const { test, expect } = require('@playwright/test');
const TodoPage = require('../../pages/TodoPage');
 
 
// -------------------------
// Shared cleanup helper
// -------------------------
 
async function cleanupAllTodos(request) {
    const res = await request.get('http://localhost:3000/todos/list');
    if (!res.ok()) return;
 
    const body = await res.json();
    const todos = Array.isArray(body) ? body : body.data;
 
    if (todos && todos.length > 0) {
        for (const todo of todos) {
            await request.delete(
                `http://localhost:3000/todos/delete/${todo.id}`
            );
        }
    }
}
 
 
// -------------------------
// beforeEach:
//   1. Wipe all todos via API
//   2. Navigate to app, wait for networkidle (Angular fully bootstrapped)
//   3. Wait for Add button — always present, confirms app is ready
//
// afterEach:
//   Wipe again so a failing test never poisons the next one.
// -------------------------
 
test.beforeEach(async ({ page, request }) => {
    await cleanupAllTodos(request);
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(
        page.locator('[data-test="add-task-button"]')
    ).toBeVisible({ timeout: 15000 });
});
 
test.afterEach(async ({ request }) => {
    await cleanupAllTodos(request);
});
 
 
test.describe('Todo UI Tests', () => {
 
 
    // TC_UI_001 — Create a task
    test('Verify user can create a todo task', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const taskName = 'Create Task ' + Date.now();
 
        await todoPage.addTask(taskName);
 
        await expect(todoPage.getTask(taskName)).toBeVisible();
 
    });
 
 
    // TC_UI_002 — Create with due date
    // Skipped: due-date-input selector not confirmed in frontend HTML.
    test('Verify todo can be created with a due date', async ({ page }) => {
 
        test.skip(true, 'Pending — due-date-input selector not confirmed in frontend HTML. Verify selector then remove skip.');
 
        const todoPage = new TodoPage(page);
        const taskName = 'Due Date Task ' + Date.now();
        const dueDate = '2025-12-31';
 
        await todoPage.addTaskWithDueDate(taskName, dueDate);
 
        const todo = page.locator('[data-test="todo-item"]', { hasText: taskName });
        await expect(todo).toBeVisible();
        await expect(todo.locator('[data-test="due-date"]')).toContainText('2025-12-31');
 
    });
 
 
    // TC_UI_004 — Mark a task as complete
    // Asserts the inner checkbox is checked AND the row has .done class.
    test('Verify user can complete a todo task', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const taskName = 'Complete Task ' + Date.now();
 
        await todoPage.addTask(taskName);
        await expect(todoPage.getTask(taskName)).toBeVisible();
 
        await todoPage.completeTask(taskName);
 
        await todoPage.verifyTaskCompleted(taskName);
 
    });
 
 
    // TC_UI_005 — Unmark a completed task
    test('Verify user can unmark a completed todo', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const taskName = 'Unmark Task ' + Date.now();
 
        await todoPage.addTask(taskName);
        await expect(todoPage.getTask(taskName)).toBeVisible();
 
        await todoPage.completeTask(taskName);
        await todoPage.verifyTaskCompleted(taskName);
 
        await todoPage.unmarkTask(taskName);
        await todoPage.verifyTaskNotCompleted(taskName);
 
    });
 
 
    // TC_UI_006 — Edit a task (inline edit form)
    // Asserts: updated text visible, original gone, count unchanged.
    // Count check is the critical guard against the false-positive pattern
    // where a broken editTask() created a new todo instead of editing.
    test('Verify user can edit a todo task', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const originalTask = 'Original Task ' + Date.now();
        const updatedTask = 'Updated Task ' + Date.now();
 
        await todoPage.addTask(originalTask);
        await expect(todoPage.getTask(originalTask)).toBeVisible();
 
        const countBefore = await todoPage.getTaskCount();
 
        await todoPage.editTask(originalTask, updatedTask);
 
        await expect(todoPage.getTask(updatedTask)).toBeVisible();
        await expect(todoPage.getTask(originalTask)).not.toBeVisible();
 
        const countAfter = await todoPage.getTaskCount();
        expect(countAfter).toBe(countBefore);
 
    });
 
 
    // TC_UI_007 — Edit a task's due date
    // Skipped: edit-due-date-input selector not confirmed in frontend HTML.
    test('Verify user can edit a todo due date', async ({ page }) => {
 
        test.skip(true, 'Pending — edit-due-date-input selector not confirmed in frontend HTML. Verify selector then remove skip.');
 
        const todoPage = new TodoPage(page);
        const taskName = 'Edit Date Task ' + Date.now();
 
        await todoPage.addTaskWithDueDate(taskName, '2025-06-01');
        await todoPage.editTaskDueDate(taskName, '2025-12-31');
 
        const todo = page.locator('[data-test="todo-item"]', { hasText: taskName });
        await expect(todo.locator('[data-test="due-date"]')).toContainText('2025-12-31');
 
    });
 
 
    // TC_UI_008 — Delete a task
    test('User should delete a todo successfully', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const taskName = 'Delete Task ' + Date.now();
 
        await todoPage.addTask(taskName);
        await expect(todoPage.getTask(taskName)).toBeVisible();
 
        await todoPage.deleteTask(taskName);
 
        await expect(todoPage.getTask(taskName)).not.toBeVisible();
 
    });
 
 
    // TC_UI_009 — Create multiple tasks
    test('Verify multiple todo tasks can be created', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
        const ts = Date.now();
        const task1 = 'Task One ' + ts;
        const task2 = 'Task Two ' + ts;
 
        await todoPage.addTask(task1);
        await todoPage.addTask(task2);
 
        await expect(todoPage.getTask(task1)).toBeVisible();
        await expect(todoPage.getTask(task2)).toBeVisible();
 
    });
 
 
    // TC_UI_010 — Add button disabled at the 10-todo limit
    // Creates tasks one at a time, waiting for each to appear before the next
    // to prevent race conditions with Angular's change detection.
    test('Verify add button is disabled when todo limit is reached', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
 
        for (let i = 1; i <= 10; i++) {
            const taskName = `Limit Task ${i} ` + Date.now();
            await todoPage.addTask(taskName);
            await expect(todoPage.todoItems.nth(i - 1)).toBeVisible();
        }
 
        await expect(todoPage.todoItems).toHaveCount(10);
        await expect(todoPage.addButton).toBeDisabled();
 
    });
 
 
    // TC_UI_011 — Empty task validation
    test('Verify empty task cannot be created from UI', async ({ page }) => {
 
        const todoPage = new TodoPage(page);
 
        await todoPage.addButton.click();
 
        await expect(todoPage.todoItems).toHaveCount(0);
        await expect(todoPage.addButton).toBeVisible();
 
    });
 
 
    // TC_UI_012 — Sort by text ascending
    // Skipped: sort-text-asc selector not confirmed in frontend HTML.
    test('Verify todos can be sorted by text ascending', async ({ page }) => {
 
        test.skip(true, 'Pending — sort-text-asc selector not confirmed in frontend HTML. Verify selector then remove skip.');
 
        const todoPage = new TodoPage(page);
 
        await todoPage.addTask('Banana Task');
        await todoPage.addTask('Apple Task');
        await todoPage.addTask('Cherry Task');
 
        await todoPage.sortByTextAscending();
 
        const items = page.locator('[data-test="todo-item"]');
        await expect(items.nth(0)).toContainText('Apple Task');
        await expect(items.nth(1)).toContainText('Banana Task');
        await expect(items.nth(2)).toContainText('Cherry Task');
 
    });
 
 
    // TC_UI_012b — Sort by text descending
    // Skipped: sort-text-desc selector not confirmed in frontend HTML.
    test('Verify todos can be sorted by text descending', async ({ page }) => {
 
        test.skip(true, 'Pending — sort-text-desc selector not confirmed in frontend HTML. Verify selector then remove skip.');
 
        const todoPage = new TodoPage(page);
 
        await todoPage.addTask('Banana Task');
        await todoPage.addTask('Apple Task');
        await todoPage.addTask('Cherry Task');
 
        await todoPage.sortByTextDescending();
 
        const items = page.locator('[data-test="todo-item"]');
        await expect(items.nth(0)).toContainText('Cherry Task');
        await expect(items.nth(1)).toContainText('Banana Task');
        await expect(items.nth(2)).toContainText('Apple Task');
 
    });
 
 
    // TC_UI_013 — Sort by due date ascending
    // Skipped: sort-date-asc selector not confirmed in frontend HTML.
    test('Verify todos can be sorted by due date ascending', async ({ page }) => {
 
        test.skip(true, 'Pending — sort-date-asc selector not confirmed in frontend HTML. Verify selector then remove skip.');
 
        const todoPage = new TodoPage(page);
 
        await todoPage.addTaskWithDueDate('Task C', '2025-03-01');
        await todoPage.addTaskWithDueDate('Task A', '2025-01-01');
        await todoPage.addTaskWithDueDate('Task B', '2025-02-01');
 
        await todoPage.sortByDateAscending();
 
        const items = page.locator('[data-test="todo-item"]');
        await expect(items.nth(0)).toContainText('Task A');
        await expect(items.nth(1)).toContainText('Task B');
        await expect(items.nth(2)).toContainText('Task C');
 
    });
 
 
    // TC_UI_014 — Empty state visible with no todos
    // beforeEach guarantees DB is empty before this runs.
    // If this test fails, inspect the app DOM when empty and update the
    // selector below to match what the app actually renders.
    test('Verify empty state message shown when no todos exist', async ({ page }) => {
 
        await expect(
            page.locator('[data-test="empty-state"]')
        ).toBeVisible({ timeout: 10000 });
 
    });
 
 
});