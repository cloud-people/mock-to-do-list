class TodoPage {


    constructor(page){

        this.page = page;


        this.taskInput =
            page.locator('[data-test="new-task-text"]');


        this.addButton =
            page.locator('[data-test="add-task-button"]');


        this.todoItems =
            page.locator('[data-test="todo-item"]');


    }



    async navigate(){

        await this.page.goto('/');

    }



    async addTask(taskName){


        await this.taskInput.fill(taskName);


        await this.addButton.click();


    }



    getTask(taskName){


        return this.todoItems
            .filter({

                hasText: taskName

            });


    }




    async completeTask(taskName){


        const todo =
            this.getTask(taskName);


        await todo
            .locator('[data-test="toggle-done"]')
            .click();


    }




    async deleteTask(taskName){


        const todo =
            this.getTask(taskName);


        await todo
            .locator('[data-test="delete-button"]')
            .click();


    }

async editTask(oldTaskName, newTaskName){


    const todo =
        this.getTask(oldTaskName);


    await todo
        .locator('[data-test="edit-button"]')
        .click();


    await this.taskInput.fill(newTaskName);


    await this.addButton.click();


}


    async getTaskCount(){


        return await this.todoItems.count();


    }


}


module.exports = TodoPage;