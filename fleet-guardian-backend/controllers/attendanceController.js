const Attendance = require('../models/Attendance'); 
const Notification = require('../models/Notification');
const { v4: uuidv4 } = require('uuid'); 

exports.getAttendance = async (req, res) => {
  try {
    const logs = await Attendance.findAll();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markAttendance = async (req, res) => {
  try {
    const { id, studentId, studentName, status, scanTime, date, parentPhone } = req.body;
    
    // 1. Save/Update Attendance
    const existing = await Attendance.findOne({ where: { studentId, date } });

    let savedAttendance;

    if (existing) {
      existing.status = status;
      existing.scanTime = scanTime; 
      
      if (status === 'Boarded') existing.boardedTime = scanTime;
      if (status === 'Dropped') existing.droppedTime = scanTime;
      if (status === 'Waiting') existing.waitingTime = scanTime;
      if (status === 'Absent') existing.absentTime = scanTime;

      savedAttendance = await existing.save();
    } else {
      savedAttendance = await Attendance.create({
        id: id || uuidv4(),
        studentId, 
        studentName, 
        status, 
        scanTime, 
        date,
        boardedTime: status === 'Boarded' ? scanTime : null,
        droppedTime: status === 'Dropped' ? scanTime : null,
        waitingTime: status === 'Waiting' ? scanTime : null,
        absentTime: status === 'Absent' ? scanTime : null
      });
    }

    // 2. Trigger Notification
    if (status === 'Boarded' || status === 'Dropped') {
      const message = `${studentName} has ${status.toLowerCase()} the bus at ${scanTime}.`;
      
      // Use a placeholder if phone is missing so the database doesn't crash
      const phoneToUse = parentPhone || "UNKNOWN_PHONE";

      await Notification.create({
        id: uuidv4(),
        recipientName: `Parent of ${studentName}`,
        recipientPhone: phoneToUse, 
        recipientType: 'Parent',
        channel: 'WhatsApp',
        message: message,
        studentId: studentId,
        status: 'Delivered' 
      });
    }

    // 3. Return the SAVED attendance record (Fixes the 500 crash)
    return res.json(savedAttendance); 

  } catch (error) {
    console.error("Backend Error saving attendance:", error); 
    res.status(500).json({ error: error.message });
  }
};