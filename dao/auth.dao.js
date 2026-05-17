const db = require('../services/mysql.service');
const cryptoService = require('../services/crypto.service');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Inserte correo electrónico y contraseña'
            });
        }

        const [rows] = await db.query(
            `SELECT 
                id_user,
                full_name,
                email,
                password_hash,
                password_salt
             FROM users
             WHERE email = ?`,
            [email]
        );

        const user = rows[0];

        if (!user) {
            return res.status(401).json({
                error: 'Credenciales no válidas'
            });
        }

        const isValid = cryptoService.verifyPassword(
            password,
            user.password_hash,
            user.password_salt
        );

        if (!isValid) {
            return res.status(401).json({
                error: 'Credenciales no válidas'
            });
        }

        res.json({
            token: `user-${user.id_user}`,
            user: {
                id_user: user.id_user,
                full_name: user.full_name,
                email: user.email
            }
        });

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
};

const register = async (req, res) => {
    try {
        const { full_name, email, password, birthdate, phone } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                error: 'Name, email and password are required'
            });
        }

        const [exist] = await db.query(
            'SELECT id_user FROM users WHERE email = ?',
            [email]
        );

        if (exist[0]) {
            return res.status(409).json({
                error: 'Correo electrónico registrado'
            });
        }

        const salt = cryptoService.generateSalt();
        const hash = cryptoService.generateHash(password, salt);

        const [result] = await db.query(
            `INSERT INTO users 
            (full_name, email, password_hash, password_salt, birthdate, phone) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                full_name,
                email,
                hash,
                salt,
                birthdate || null,
                phone || null
            ]
        );

        const userId = result.insertId;

        await db.query(
            `INSERT INTO beneficiaries 
            (id_user, full_name, birthdate, relation) 
            VALUES (?, ?, ?, ?)`,
            [
                userId,
                full_name,
                birthdate || null,
                'Titular'
            ]
        );

        res.status(201).json({
            token: `user-${userId}`,
            user: {
                id_user: userId,
                full_name,
                email
            }
        });

    } catch (err) {
    console.error('AUTH ERROR:', err);
    res.status(500).json({ error: err.message });
    }
};

const logout = async (req, res) => {
    res.json({ message: 'Cerrando sesión' });
};

module.exports = { login, register, logout };
