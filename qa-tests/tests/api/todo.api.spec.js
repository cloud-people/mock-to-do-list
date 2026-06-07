const { test, expect } = require('@playwright/test');
const { generateTaskName } = require('../../utils/testData');
 
 
async function cleanupAllTodos(request) {
    const res = await request.get('/todos/list');
    if (!res.ok()) return;
 
    const body = await res.json();
    const todos = Array.isArray(body) ? body : body.data;
 
    if (todos && todos.length > 0) {
        for (const todo of todos) {
            await request.delete(`/todos/delete/${todo.id}`);
        }
    }
}
 
test.beforeEach(async ({ request }) => {
    await cleanupAllTodos(request);
});
 
test.afterEach(async ({ request }) => {
    await cleanupAllTodos(request);
});
 
 
test.describe('Todo API Tests', () => {
 
 
    // TC_API_001 — Full lifecycle
    test('Validate complete todo API workflow', async ({ request }) => {
 
        const taskName = generateTaskName('API Task');
 
        const createResponse = await request.post('/todos/create', {
            data: { text: taskName }
        });
        expect(createResponse.status()).toBe(201);
 
        const createdTodo = await createResponse.json();
        expect(createdTodo.text).toBe(taskName);
        expect(createdTodo.id).toBeTruthy();
        expect(createdTodo.done).toBe(false);
 
        const todoId = createdTodo.id;
 
        const listResponse = await request.get('/todos/list');
        expect(listResponse.status()).toBe(200);
 
        const todos = await listResponse.json();
        expect(Array.isArray(todos)).toBeTruthy();
        expect(todos.some(t => t.id === todoId)).toBeTruthy();
 
        const updatedText = generateTaskName('Updated API Task');
        const editResponse = await request.put(`/todos/edit/${todoId}`, {
            data: { text: updatedText }
        });
        expect(editResponse.status()).toBe(200);
 
        const editedTodo = await editResponse.json();
        expect(editedTodo.text).toBe(updatedText);
        expect(editedTodo.id).toBe(todoId);
 
        const doneResponse = await request.patch(`/todos/done/${todoId}`, {
            data: { done: true }
        });
        expect(doneResponse.status()).toBe(200);
        expect((await doneResponse.json()).done).toBe(true);
 
        const deleteResponse = await request.delete(`/todos/delete/${todoId}`);
        expect(deleteResponse.status()).toBe(204);
 
        const afterDelete = await request.get('/todos/list');
        const remaining = await afterDelete.json();
        expect(remaining.some(t => t.id === todoId)).toBeFalsy();
 
    });
 
 
    // TC_API_002 — Create with due date
    test('Should create todo with a valid due date', async ({ request }) => {
 
        const response = await request.post('/todos/create', {
            data: {
                text: 'Due Date API Task ' + Date.now(),
                dueDate: '2025-12-31'
            }
        });
 
        expect(response.status()).toBe(201);
 
        const todo = await response.json();
        expect(todo.dueDate).toBe('2025-12-31');
 
    });
 
 
    // TC_API_003 — GET list returns 200 with correct shape
    test('Should return 200 and todo list', async ({ request }) => {
 
        await request.post('/todos/create', {
            data: { text: 'List Test ' + Date.now() }
        });
 
        const listResponse = await request.get('/todos/list');
        expect(listResponse.status()).toBe(200);
 
        const todos = await listResponse.json();
        expect(Array.isArray(todos)).toBeTruthy();
        expect(todos.length).toBeGreaterThan(0);
 
        const first = todos[0];
        expect(first).toHaveProperty('id');
        expect(first).toHaveProperty('text');
        expect(first).toHaveProperty('done');
        expect(first).toHaveProperty('createdAt');
 
    });
 
 
    // TC_API_006 — Unmark completed todo
    test('Should allow unmarking a completed todo back to undone', async ({ request }) => {
 
        const createRes = await request.post('/todos/create', {
            data: { text: 'Unmark Test ' + Date.now() }
        });
        expect(createRes.status()).toBe(201);
 
        const todo = await createRes.json();
 
        const markRes = await request.patch(`/todos/done/${todo.id}`, {
            data: { done: true }
        });
        expect(markRes.status()).toBe(200);
        expect((await markRes.json()).done).toBe(true);
 
        const unmarkRes = await request.patch(`/todos/done/${todo.id}`, {
            data: { done: false }
        });
        expect(unmarkRes.status()).toBe(200);
        expect((await unmarkRes.json()).done).toBe(false);
 
    });
 
 
    // TC_API_008 — Persistence check
    test('Should persist todo to file after creation', async ({ request }) => {
 
        const taskName = 'Persist Test ' + Date.now();
 
        const createRes = await request.post('/todos/create', {
            data: { text: taskName }
        });
        expect(createRes.status()).toBe(201);
 
        const created = await createRes.json();
 
        const listRes = await request.get('/todos/list');
        expect(listRes.status()).toBe(200);
 
        const todos = await listRes.json();
        const found = todos.find(t => t.id === created.id);
 
        expect(found).toBeDefined();
        expect(found.text).toBe(taskName);
 
    });
 
 
    // TC_NEG_001a — Create with empty text
    test('Should return 400 when creating todo with empty text', async ({ request }) => {
 
        const response = await request.post('/todos/create', {
            data: { text: '' }
        });
 
        expect(response.status()).toBe(400);
 
    });
 
 
    // TC_NEG_001b — Create with missing text field
    test('Should return 400 when creating todo with missing text field', async ({ request }) => {
 
        const response = await request.post('/todos/create', {
            data: {}
        });
 
        expect(response.status()).toBe(400);
 
    });
 
 
    // TC_NEG_002 — Edit non-existent ID
    test('Should return 404 when editing a non-existing todo', async ({ request }) => {
 
        const response = await request.put('/todos/edit/non-existent-id', {
            data: { text: 'Ghost update' }
        });
 
        expect(response.status()).toBe(404);
 
    });
 
 
    // TC_NEG_003 — Delete non-existent ID
    test('Should return 404 when deleting a non-existing todo', async ({ request }) => {
 
        const response = await request.delete('/todos/delete/non-existent-id');
 
        expect(response.status()).toBe(404);
 
    });
 
 
    // -------------------------
    // TC_NEG_005 — Invalid due date format
    //
    // ⚠️  EXPECTED TO FAIL — BUG-002
    //
    // Expected  : 400 when dueDate is not a valid YYYY-MM-DD string
    // Actual    : 201 — invalid date stored as-is in todos.json
    // Root cause: No dueDate format validation in todos.service.ts
    // Impact    : Corrupt dates break sorting and display features
    // Status    : Open — pending backend fix
    // -------------------------
 
    test('BUG-002 | Should return 400 for invalid due date format', async ({ request }) => {
 
        const response = await request.post('/todos/create', {
            data: {
                text: 'Invalid Date Task',
                dueDate: 'not-a-date'
            }
        });
 
        expect(response.status()).toBe(400);
 
    });
 
 
    // -------------------------
    // TC_UI_010 / BUG-001 — Off-by-one at the 10-todo limit
    //
    // ⚠️  EXPECTED TO FAIL — BUG-001
    //
    // Expected  : POST /todos/create returns 400 when 10 todos already exist
    // Actual    : API returns 201 and creates an 11th todo
    // Root cause: todos.service.ts uses `todos.length > MAX_TODOS` (strict >)
    //             should be `todos.length >= MAX_TODOS`
    // UI impact : Angular disables Add at count === 10 but API still accepts
    //             — UI/API contract mismatch
    // Status    : Open — pending backend fix
    // -------------------------
 
    test('BUG-001 | Should reject creation beyond maximum limit (off-by-one)', async ({ request }) => {
 
        // Create exactly 10 todos — all must succeed
        for (let i = 1; i <= 10; i++) {
            const res = await request.post('/todos/create', {
                data: { text: `Limit Test ${i} ` + Date.now() }
            });
            expect(res.status()).toBe(201);
        }
 
        // Confirm exactly 10 exist before attempting the 11th
        const listRes = await request.get('/todos/list');
        const todos = await listRes.json();
        expect(todos.length).toBe(10);
 
        // 11th creation should be rejected — currently returns 201 due to bug
        const limitResponse = await request.post('/todos/create', {
            data: { text: 'Over Limit ' + Date.now() }
        });
 
        expect(limitResponse.status()).toBe(400);
 
    });
 
 
});