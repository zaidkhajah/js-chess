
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

const range = function (start, end, step=1) {
    // returns the range of numbers from start to and excluding end.
    const r = [];
    for (let i=start; i < end; i+=step) r.push(i);
    return r;
}

export { areArraysEqual, includesArray, range }