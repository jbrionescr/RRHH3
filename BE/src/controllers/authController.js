const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const envUser = process.env.RRHH_USER || 'admin';
    const envPass = process.env.RRHH_PASS || 'admin123';

    if (username === envUser && password === envPass) {
      const token = jwt.sign(
        { role: 'rrhh', username },
        process.env.JWT_SECRET || 'supersecretkeyforenps',
        { expiresIn: '24h' }
      );
      return res.json({ token, role: 'rrhh' });
    }

    return res.status(401).json({ error: 'Credenciales inválidas' });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};
