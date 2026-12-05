const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');

router.get('/', feeController.getFees); 
router.post('/', feeController.createFee); // <-- ADD THIS
router.put('/:id', feeController.updateFeeStatus);

module.exports = router;