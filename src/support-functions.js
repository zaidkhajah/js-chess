
const areArraysEqual = function (arr1, arr2) {
    if (!(Array.isArray(arr1) && Array.isArray(arr2))) return false;
    if (arr1.length !== arr2.length) return false;
    return arr1.every( (v, i) => v === arr2[i]);
}

export { areArraysEqual }