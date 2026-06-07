const { expect } = require('@playwright/test');
 
 
class TodoPage {
 
    constructor(page) {
        this.page = page;
        this.taskInput = page.locator('[data-test="new-task-text"]');
        this.addButton = page.locator('[data-test="add-task-button"]');
        this.todoItems = page.locator('[data-test="todo-item"]');
    }
 
 
    // -------------------------
    // Navigation
    // -------------------------
 
    async navigate() {
        await this.page.goto('/');
    }
 
 
    // -------------------------
    // Create
    // -------------------------
 
    async addTask(taskName) {
        await this.taskInput.fill(taskName);
        await this.addButton.click();
    }
 
    async addTaskWithDueDate(taskName, dueDate) {
        await this.taskInput.fill(taskName);
        await this.page
            .locator('[data-test="due-date-input"]')
            .fill(dueDate);
        await this.addButton.click();
    }
 
 
    // -------------------------
    // Read / Query
    // -------------------------
 
    getTask(taskName) {
        return this.page
            .locator('[data-test="todo-item"]')
            .filter({ hasText: taskName });
    }
 
    getTaskCheckbox(taskName) {
        return this.getTask(taskName)
            .locator('[data-test="toggle-done"]');
    }
 
    async getTaskCount() {
        return await this.todoItems.count();
    }
 
 
    // -------------------------
    // Complete / Uncomplete
    // -------------------------
 
    async completeTask(taskName) {
        const todo = this.getTask(taskName);
        await todo
            .locator('[data-test="toggle-done"]')
            .click();
    }
 
    async unmarkTask(taskName) {
        const todo = this.getTask(taskName);
        await todo
            .locator('[data-test="toggle-done"]')
            .click();
    }
 
 
    // -------------------------
    // Verify completion state
    //
    // toggle-done is a <mat-checkbox> (Angular Material).
    // It renders an inner <input type="checkbox"> inside the component.
    // We must locate that inner input to use .toBeChecked() correctly.
    // -------------------------
 
    async verifyTaskCompleted(taskName) {
        const todo = this.getTask(taskName);
 
        // Drill into the inner native <input> that mat-checkbox renders
        const innerCheckbox = todo
            .locator('[data-test="toggle-done"] input[type="checkbox"]');
 
        await expect(innerCheckbox).toBeChecked();
 
        // Assert row has the visual done class
        await expect(todo).toHaveClass(/done/);
    }
 
    async verifyTaskNotCompleted(taskName) {
        const todo = this.getTask(taskName);
 
        const innerCheckbox = todo
            .locator('[data-test="toggle-done"] input[type="checkbox"]');
 
        await expect(innerCheckbox).not.toBeChecked();
        await expect(todo).not.toHaveClass(/done/);
    }
 
 
    // -------------------------
    // Edit
    //
    // Drives the inline edit form rendered by the app:
    //   [data-test="edit-button"]     → enters inline edit mode
    //   [data-test="edit-task-text"]  → inline text input (NOT the create input)
    //   [data-test="save-edit-button"] → commits the edit
    //
    // This is correct. The old broken version was filling taskInput (create form)
    // and clicking addButton — which created a new todo instead of editing.
    // -------------------------
 
    async editTask(oldTaskName, newTaskName) {
        const todo = this.getTask(oldTaskName);
 
        await todo
            .locator('[data-test="edit-button"]')
            .click();
 
        const editInput = this.page
            .locator('[data-test="edit-task-text"]');
 
        await editInput.clear();
        await editInput.fill(newTaskName);
 
        await this.page
            .locator('[data-test="save-edit-button"]')
            .click();
    }
 
    async editTaskDueDate(taskName, newDueDate) {
        const todo = this.getTask(taskName);
 
        await todo
            .locator('[data-test="edit-button"]')
            .click();
 
        const dateInput = this.page
            .locator('[data-test="edit-due-date-input"]');
 
        await dateInput.clear();
        await dateInput.fill(newDueDate);
 
        await this.page
            .locator('[data-test="save-edit-button"]')
            .click();
    }
 
 
    // -------------------------
    // Delete
    // -------------------------
 
    async deleteTask(taskName) {
        const todo = this.getTask(taskName);
        await todo
            .locator('[data-test="delete-button"]')
            .click();
    }
 
 
    // -------------------------
    // Sorting
    // -------------------------
 
    async sortByTextAscending() {
        await this.page
            .locator('[data-test="sort-text-asc"]')
            .click();
    }
 
    async sortByTextDescending() {
        await this.page
            .locator('[data-test="sort-text-desc"]')
            .click();
    }
 
    async sortByDateAscending() {
        await this.page
            .locator('[data-test="sort-date-asc"]')
            .click();
    }
 
    async sortByDateDescending() {
        await this.page
            .locator('[data-test="sort-date-desc"]')
            .click();
    }
 
 
    // -------------------------
    // Empty state
    // -------------------------
 
    async isEmptyStateVisible() {
        return await this.page
            .locator('[data-test="empty-state"]')
            .isVisible();
    }
 
}
 
module.exports = TodoPage;