
const areArraysEqual = function (arr1, arr2) {
    if (!(Array.isArray(arr1) && Array.isArray(arr2))) return false;
    if (arr1.length !== arr2.length) return false;
    return arr1.every( (v, i) => v === arr2[i]);
}

const includesArray = function (parentArr, childArr) {
    if (!(Array.isArray(parentArr) && Array.isArray(childArr))) return false;
    for (let subArr of parentArr) {
        if (areArraysEqual(subArr, childArr)) return true;
    }
    return false;
}

export { areArraysEqual, includesArray }