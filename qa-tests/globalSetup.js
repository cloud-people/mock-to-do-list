const { execSync } = require('child_process');


async function globalSetup(){


    execSync(
        'node utils/seedDatabase.js',
        {
            stdio:'inherit'
        }
    );


}


module.exports = globalSetup;