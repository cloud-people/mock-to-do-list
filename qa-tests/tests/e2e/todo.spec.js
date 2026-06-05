const { test, expect } = require('@playwright/test');

const TodoPage = require('../../pages/TodoPage');

const { generateTaskName } = require('../../utils/testData');


test.describe('Todo UI Tests', () => {


let todoPage;


test.beforeEach(async ({ page }) => {


    todoPage = new TodoPage(page);


    await todoPage.navigate();


});



test('Verify user can create a new todo task', async () => {


    const taskName =
        generateTaskName('Task');


    await todoPage.addTask(taskName);


    await expect(
        todoPage.getTask(taskName)
    ).toBeVisible();


});




test('Verify user can complete a todo task', async () => {


    const taskName =
        generateTaskName('Complete Task');


    await todoPage.addTask(taskName);


    await todoPage.completeTask(taskName);


    await expect(
        todoPage.getTask(taskName)
    ).toBeVisible();


});





test('Verify multiple todo tasks can be created', async () => {


    const task1 =
        generateTaskName('Task One');


    const task2 =
        generateTaskName('Task Two');


    await todoPage.addTask(task1);


    await todoPage.addTask(task2);


    await expect(
        todoPage.getTask(task1)
    ).toBeVisible();


    await expect(
        todoPage.getTask(task2)
    ).toBeVisible();


});





test('User should delete a todo successfully', async () => {


    const taskName =
        generateTaskName('Delete Task');


    await todoPage.addTask(taskName);


    await expect(
        todoPage.getTask(taskName)
    ).toBeVisible();


    await todoPage.deleteTask(taskName);


    await expect(
        todoPage.getTask(taskName)
    ).not.toBeVisible();


});

test('User should edit a todo successfully', async () => {


    const taskName =
        generateTaskName('Edit Task');


    const updatedTaskName =
        generateTaskName('Updated Task');


    await todoPage.addTask(taskName);


    await expect(
        todoPage.getTask(taskName)
    ).toBeVisible();



    await todoPage.editTask(
        taskName,
        updatedTaskName
    );



    await expect(
        todoPage.getTask(updatedTaskName)
    ).toBeVisible();


});
});