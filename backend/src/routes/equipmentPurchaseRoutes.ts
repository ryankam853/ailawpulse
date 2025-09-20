// 暫時禁用設備採購管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getEquipmentPurchases,
  createEquipmentPurchase,
  getEquipmentPurchase,
  updateEquipmentPurchase,
  deleteEquipmentPurchase,
  getSoftwareList,
  getHardwareList,
  getUpcomingRenewals
} from '../controllers/equipmentPurchaseController';

const router = express.Router();

// 獲取設備採購列表
router.get('/', authenticateToken, getEquipmentPurchases);

// 獲取軟件列表
router.get('/software', authenticateToken, getSoftwareList);

// 獲取硬體設備列表
router.get('/hardware', authenticateToken, getHardwareList);

// 獲取即將到期的軟件續期
router.get('/upcoming-renewals', authenticateToken, getUpcomingRenewals);

// 創建設備採購
router.post('/', authenticateToken, createEquipmentPurchase);

// 獲取設備採購詳情
router.get('/:id', authenticateToken, getEquipmentPurchase);

// 更新設備採購
router.put('/:id', authenticateToken, updateEquipmentPurchase);

// 刪除設備採購
router.delete('/:id', authenticateToken, deleteEquipmentPurchase);
*/

export default {}; 