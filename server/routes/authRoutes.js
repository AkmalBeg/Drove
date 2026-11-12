import experess from 'express';
import { registerUser, loginUser, logoutUser, getme } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const authrouter = experess.Router();

authrouter.post('/register', registerUser);
authrouter.post('/login', loginUser);
authrouter.post('/logout',protect, logoutUser);
authrouter.get('/me', protect, getme);

export default authrouter;