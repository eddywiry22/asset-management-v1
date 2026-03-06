function sendResponse(res, status, data, message = 'OK') {
  return res.status(status).json({ message, data });
}

module.exports = { sendResponse };
