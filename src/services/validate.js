/**
 * Created by PanJiaChen on 16/11/18.
 */

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
  return /^(https?:|mailto:|tel:)/.test(path);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUsername(str) {
  const valid_map = ['admin', 'editor'];
  return valid_map.indexOf(str.trim()) >= 0;
}

export function validateMobileNumber(rule, value, callback) {
  if (value === '') {
    callback(new Error('The phone number is required'));
  } else if (!value.match(/^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/)) {
    callback(new Error('Invalid phone number'));
  } else {
    callback();
  }
}
export function validateDomain(rule, value, callback) {
  if (value === '') {
    callback(new Error('The domain url is required'));
  } else if (!value.match(/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/)) {
    callback(new Error('Invalid domain url'));
  } else {
    callback();
  }
}
export function validateMobileNumberWithEmptyValue(rule, value, callback) {
  if (value === '' || value === null) {
    callback();
  } else if (!value.match(/^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/)) {
    callback(new Error('Invalid mobile phone number'));
  } else {
    callback();
  }
}
export function validatePhoneNumber(rule, value, callback) {
  if (value === '' || value === null || value === undefined) {
    callback();
  } else if (
    !value.match(/^\(?([0-9]{4})\)?[-. ]?([0-9]{4})[-. ]?([0-9]{3})$/) &&
    !value.match(/^\(?([0-9]{3})\)?[-. ]?([0-9]{4})[-. ]?([0-9]{4})$/)
  ) {
    callback(new Error('Invalid phone number'));
  } else {
    callback();
  }
}

export function isVietnamesePhoneNumber(number) {
  return /(03|05|07|08|09|01[2|6|8|9])+([0-9]{8})\b/.test(number);
}
