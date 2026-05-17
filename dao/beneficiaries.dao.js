const db = require('../services/mysql.service');

// Beneficiarios

const getAll = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM beneficiaries WHERE id_user = ? ORDER BY id_beneficiary',
            [req.params.userId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getById = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM beneficiaries WHERE id_beneficiary = ?',
            [req.params.id]
        );
        if (!rows[0]) return res.status(404).json({ error: 'Beneficiario no encontrado' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const create = async (req, res) => {
    try {
        const { full_name, birthdate, relation } = req.body;
        if (!full_name || !relation) {
            return res.status(400).json({ error: 'Inserte nombre y parentesco' });
        }
        const [result] = await db.query(
            'INSERT INTO beneficiaries (id_user, full_name, birthdate, relation) VALUES (?, ?, ?, ?)',
            [req.params.userId, full_name, birthdate || null, relation]
        );
        res.status(201).json({ id_beneficiary: result.insertId, full_name, relation });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const update = async (req, res) => {
    try {
        const { full_name, birthdate, relation } = req.body;
        const [result] = await db.query(
            'UPDATE beneficiaries SET full_name = ?, birthdate = ?, relation = ? WHERE id_beneficiary = ?',
            [full_name, birthdate || null, relation, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Beneficiario no encontrado' });
        res.json({ message: 'Beneficiario actualizado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const remove = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM beneficiaries WHERE id_beneficiary = ?',
            [req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Beneficiario no encontrado' });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Summary 

const getSummary = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;

        const [byYear] = await db.query(
            `SELECT YEAR(record_date) AS year,
                    COUNT(*)          AS count,
                    specialty         AS top_specialty
             FROM records
             WHERE id_beneficiary = ? AND record_type = 'medical'
             GROUP BY YEAR(record_date), specialty
             ORDER BY YEAR(record_date) DESC, count DESC`,
            [beneficiaryId]
        );

        const yearsMap = {};
        byYear.forEach(row => {
            if (!yearsMap[row.year]) {
                yearsMap[row.year] = { year: row.year, count: 0, top_specialty: row.top_specialty };
            }
            yearsMap[row.year].count += row.count;
        });

        res.json({ years: Object.values(yearsMap) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAll, getById, create, update, remove, getSummary };