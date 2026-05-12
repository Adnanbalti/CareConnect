const sendToken = (user, statusCode, res) => {
  // Create a JWT token with the user's generated token
  const token = user.generateAuthToken();

  // Set the token as a cookie in the response
  const options = {
    expires: new Date(Date.now() + process.env.COOKIE_EXPIRES_TIME * 30 * 60 * 60 * 1000), // Adjust the expiration time as needed
    httpOnly: true,
  };

  // Send a response with the token and status code
  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      // Add other response data as needed
    });
};

module.exports = sendToken;
