const { test, expect } = require('@playwright/test');

const { generateTaskName } = require('../../utils/testData');


test.describe('Todo API Tests', () => {


test('Validate complete todo API workflow', async ({ request }) => {


    // -------------------------
    // CREATE TODO
    // -------------------------

    const taskName =
        generateTaskName('API Task');


    const createResponse =
        await request.post('/todos/create', {

            data: {
                text: taskName
            }

        });


    expect(createResponse.status())
        .toBe(201);


    const createdTodo =
        await createResponse.json();


    expect(createdTodo.text)
        .toBe(taskName);


    const todoId = createdTodo.id;



    // -------------------------
    // GET TODO LIST
    // -------------------------


    const listResponse =
        await request.get('/todos/list');


    expect(listResponse.status())
        .toBe(200);


    const todos =
        await listResponse.json();


    const todoExists =
        todos.some(todo =>
            todo.id === todoId
        );


    expect(todoExists)
        .toBeTruthy();




    // -------------------------
    // EDIT TODO
    // -------------------------


    const updatedText =
        generateTaskName('Updated API Task');


    const editResponse =
        await request.put(
            `/todos/edit/${todoId}`,
            {

                data: {

                    text: updatedText

                }

            }
        );


    expect(editResponse.status())
        .toBe(200);


    const editedTodo =
        await editResponse.json();


    expect(editedTodo.text)
        .toBe(updatedText);




    // -------------------------
    // MARK TODO DONE
    // -------------------------


    const doneResponse =
        await request.patch(
            `/todos/done/${todoId}`,
            {

                data: {

                    done:true

                }

            }
        );


    expect(doneResponse.status())
        .toBe(200);


    const completedTodo =
        await doneResponse.json();


    expect(completedTodo.done)
        .toBe(true);




    // -------------------------
    // DELETE TODO
    // -------------------------


    const deleteResponse =
        await request.delete(
            `/todos/delete/${todoId}`
        );


    expect(deleteResponse.status())
        .toBe(204);


});



});