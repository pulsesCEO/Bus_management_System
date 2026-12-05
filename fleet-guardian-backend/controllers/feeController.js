const Fee = require('../models/Fee');

exports.getFees = async (req, res) => {
  try {
    const fees = await Fee.findAll();
    res.json(fees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateFeeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const fee = await Fee.findByPk(id);
    if (!fee) return res.status(404).json({ error: 'Fee record not found' });

    fee.status = status;
    await fee.save();
    
    res.json(fee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};  


exports.createFee = async (req, res) => {
  try {
    const newFee = await Fee.create(req.body);
    res.status(201).json(newFee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};