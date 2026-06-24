

function processData(data) {
  let numbers = [];
  let alphabets = [];
  let specialChars = [];

  data.forEach((item) => {
    if (!isNaN(item)) {
      numbers.push(item);
    } 
    else if (/^[a-zA-Z]+$/.test(item)) {
      alphabets.push(item);
    } 
    else {
      specialChars.push(item);
    }
  });

  return {
    numbers,
    alphabets,
    specialChars
  };
}

module.exports = processData;