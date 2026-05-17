const db = require('../services/mysql.service');

const getAll = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM tags ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const create = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });
        const [result] = await db.query('INSERT INTO tags (name) VALUES (?)', [name]);
        res.status(201).json({ id_tag: result.insertId, name });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Tag already exists' });
        }
        res.status(500).json({ error: err.message });
    }
};

const remove = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM tags WHERE id_tag = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Tag not found' });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAll, create, remove };
