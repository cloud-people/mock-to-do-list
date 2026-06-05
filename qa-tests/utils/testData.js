function generateTaskName(prefix){

    return `${prefix} ${Date.now()}`;

}


module.exports = {
    generateTaskName
};