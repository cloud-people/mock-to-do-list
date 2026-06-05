const fs = require('fs');

const path = require('path');


const seedFile =
    path.join(
        __dirname,
        '../fixtures/todos.seed.json'
    );


const databaseFile =
    path.join(
        __dirname,
        '../../backend/todos.json'
    );



fs.copyFileSync(
    seedFile,
    databaseFile
);


console.log(
    'Database seeded successfully'
);