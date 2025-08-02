const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Set token in cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const options = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res.status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone
      }
    });
};

// Set remember me cookies
const setRememberMeCookies = async (user, res) => {
  const rememberToken = user.generateRememberToken();
  await user.save();

  const options = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res.cookie('remember_token', rememberToken, options);
  res.cookie('user_id', user._id.toString(), options);
};

// Clear remember me cookies
const clearRememberMeCookies = (res) => {
  res.clearCookie('remember_token');
  res.clearCookie('user_id');
  res.clearCookie('token');
};

module.exports = {
  generateToken,
  sendTokenResponse,
  setRememberMeCookies,
  clearRememberMeCookies
}; 