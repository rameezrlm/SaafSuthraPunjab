const SmartDustbin = require('../models/SmartDustbin');
const Alert = require('../models/Alert');
const socketService = require('./socket');

const checkInactivity = async () => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    // Find all active dustbins that haven't sent a heartbeat in the last 5 minutes
    const inactiveBins = await SmartDustbin.find({
      status: 'active',
      lastHeartbeat: { $lt: fiveMinutesAgo },
    });

    for (const bin of inactiveBins) {
      bin.status = 'inactive';
      await bin.save();

      console.log(`[Heartbeat] Dustbin ${bin.binId} has been marked inactive (offline).`);

      // Create an OFFLINE alert if there isn't an active one
      const existingAlert = await Alert.findOne({
        dustbinId: bin._id,
        type: 'OFFLINE',
        status: 'active',
      });

      let alertObj = existingAlert;
      if (!existingAlert) {
        alertObj = new Alert({
          dustbinId: bin._id,
          type: 'OFFLINE',
          message: `Dustbin ${bin.name} (${bin.binId}) is offline. No heartbeat received in the last 5 minutes.`,
          status: 'active',
        });
        await alertObj.save();

        // Broadcast the alert
        socketService.emitAlert(alertObj);
      }

      // Broadcast bin status update
      socketService.emitDustbinUpdate(bin.binId, {
        status: 'inactive',
        lastHeartbeat: bin.lastHeartbeat,
        latestAlert: alertObj,
      });
    }
  } catch (error) {
    console.error('[Heartbeat] Error in heartbeat inactivity check:', error.message);
  }
};

const startHeartbeatMonitor = () => {
  // Run every 60 seconds
  setInterval(checkInactivity, 60000);
  console.log('[Heartbeat] Heartbeat background monitor started (checking every 60s)...');
};

module.exports = startHeartbeatMonitor;
