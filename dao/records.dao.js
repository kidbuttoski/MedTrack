const db = require('../services/mysql.service');

// filtro
function typeFilter(recordType) {
    if (recordType === 'medical')      return "AND r.record_type = 'medical'";
    if (recordType === 'appointment')  return "AND r.record_type = 'appointment'";
    return '';
}

const getAll = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;
        const { type } = req.query;

        const [rows] = await db.query(
            `SELECT r.id_record, r.id_beneficiary, r.record_type, r.record_date,
                    r.specialty, r.visit_type, r.reason, r.result, r.notes,
                    r.scheduled_time, r.location, r.status,
                    r.file_name, r.file_mime,
                    DATE(r.record_date) < CURDATE()        AS is_past,
                    DAY(r.record_date)                     AS day,
                    MONTHNAME(r.record_date)               AS month,
                    GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ',') AS tags
             FROM records r
             LEFT JOIN records_has_tags rht ON rht.id_record = r.id_record
             LEFT JOIN tags t ON t.id_tag = rht.id_tag
             WHERE r.id_beneficiary = ? ${typeFilter(type)}
             GROUP BY r.id_record
             ORDER BY r.record_date DESC`,
            [beneficiaryId]
        );

        const formatted = rows.map(r => ({
            ...r,
            tags: r.tags ? r.tags.split(',') : []
        }));
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getById = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT r.*,
                    GROUP_CONCAT(t.id_tag ORDER BY t.name SEPARATOR ',')  AS tag_ids,
                    GROUP_CONCAT(t.name  ORDER BY t.name SEPARATOR ',')   AS tag_names
             FROM records r
             LEFT JOIN records_has_tags rht ON rht.id_record = r.id_record
             LEFT JOIN tags t ON t.id_tag = rht.id_tag
             WHERE r.id_record = ?
             GROUP BY r.id_record`,
            [req.params.id]
        );
        if (!rows[0]) return res.status(404).json({ error: 'Registro no encontrado' });

        const rec = {
            ...rows[0],
            tag_ids:   rows[0].tag_ids   ? rows[0].tag_ids.split(',').map(Number) : [],
            tag_names: rows[0].tag_names ? rows[0].tag_names.split(',') : [],
            file: rows[0].file ? rows[0].file.toString('base64') : null
        };
        res.json(rec);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const create = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;
        const {
            record_type, record_date, specialty, visit_type,
            reason, result, notes,
            scheduled_time, location, status,
            tag_ids,
            file_base64, file_name, file_mime
        } = req.body;

        if (!record_date) return res.status(400).json({ error: 'Se requiere la fecha de registro.' });

        const fileBuffer = file_base64 ? Buffer.from(file_base64, 'base64') : null;

        const [dbResult] = await db.query(
            `INSERT INTO records
             (id_beneficiary, record_type, record_date, specialty, visit_type,
              reason, result, notes, scheduled_time, location, status,
              file, file_name, file_mime)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                beneficiaryId,
                record_type || 'medical',
                record_date,
                specialty  || null,
                visit_type || null,
                reason     || null,
                result     || null,
                notes      || null,
                scheduled_time || null,
                location   || null,
                status     || 'pending',
                fileBuffer,
                file_name  || null,
                file_mime  || null
            ]
        );

        const recordId = dbResult.insertId;

        if (Array.isArray(tag_ids) && tag_ids.length > 0) {
            const tagValues = tag_ids.map(tid => [recordId, tid]);
            await db.query('INSERT INTO records_has_tags (id_record, id_tag) VALUES ?', [tagValues]);
        }

        res.status(201).json({ id_record: recordId, record_date, specialty, record_type: record_type || 'medical' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const update = async (req, res) => {
    try {
        const recordId = req.params.id;
        const {
            record_date, specialty, visit_type,
            reason, result, notes,
            scheduled_time, location, status,
            tag_ids,
            file_base64, file_name, file_mime
        } = req.body;

        if (!record_date) return res.status(400).json({ error: 'Se requiere la fecha de registro.' });

        const fileBuffer = file_base64 ? Buffer.from(file_base64, 'base64') : null;

        let query, params;
        if (fileBuffer) {
            query = `UPDATE records SET record_date = ?, specialty = ?, visit_type = ?,
                     reason = ?, result = ?, notes = ?, scheduled_time = ?,
                     location = ?, status = ?, file = ?, file_name = ?, file_mime = ?
                     WHERE id_record = ?`;
            params = [record_date, specialty || null, visit_type || null, reason || null,
                      result || null, notes || null, scheduled_time || null,
                      location || null, status || 'pending',
                      fileBuffer, file_name || null, file_mime || null, recordId];
        } else {
            query = `UPDATE records SET record_date = ?, specialty = ?, visit_type = ?,
                     reason = ?, result = ?, notes = ?, scheduled_time = ?,
                     location = ?, status = ?
                     WHERE id_record = ?`;
            params = [record_date, specialty || null, visit_type || null, reason || null,
                      result || null, notes || null, scheduled_time || null,
                      location || null, status || 'pending', recordId];
        }

        const [dbResult] = await db.query(query, params);
        if (dbResult.affectedRows === 0) return res.status(404).json({ error: 'Registro no encontrado' });

        await db.query('DELETE FROM records_has_tags WHERE id_record = ?', [recordId]);
        if (Array.isArray(tag_ids) && tag_ids.length > 0) {
            const tagValues = tag_ids.map(tid => [recordId, tid]);
            await db.query('INSERT INTO records_has_tags (id_record, id_tag) VALUES ?', [tagValues]);
        }

        res.json({ message: 'Registro actualizado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const remove = async (req, res) => {
    try {
        const [dbResult] = await db.query(
            'DELETE FROM records WHERE id_record = ?',
            [req.params.id]
        );
        if (dbResult.affectedRows === 0) return res.status(404).json({ error: 'Registro no encontrado' });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAll, getById, create, update, remove };
