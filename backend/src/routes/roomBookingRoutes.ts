// 暫時禁用會議室預訂功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getBookingCalendar
} from '../controllers/roomBookingController';

const router = express.Router();

// 會議室預約路由
router.post('/', authenticateToken, createRoomBooking);
router.get('/', authenticateToken, getRoomBookings);
router.get('/calendar', authenticateToken, getRoomBookingCalendar);
router.get('/:id', authenticateToken, getRoomBookingById);
router.put('/:id', authenticateToken, updateRoomBooking);
router.delete('/:id', authenticateToken, deleteRoomBooking);
*/

export default {}; 