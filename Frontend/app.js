document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const prioritySelect = document.getElementById('priority-select');
    const dueDateInput = document.getElementById('due-date');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const exportBtn = document.getElementById('export-btn');
    const importBtn = document.getElementById('import-btn');
    const totalTasksSpan = document.getElementById('total-tasks');
    const completedTasksSpan = document.getElementById('completed-tasks');

    // State
    let tasks = [];
    let currentFilter = 'all';

    // Initialize
    loadTasks();
    renderTasks();
    updateStats();

    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => filterTasks(btn.dataset.filter));
    });

    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    exportBtn.addEventListener('click', exportTasks);
    importBtn.addEventListener('click', importTasks);

    // Functions
    function addTask() {
        const text = taskInput.value.trim();
        const priority = prioritySelect.value;
        const dueDate = dueDateInput.value;
        
        if (!text) return;

        const task = {
            id: Date.now(),
            text,
            completed: false,
            priority,
            dueDate: dueDate || null,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(task);
        saveTasks();
        renderTasks();
        updateStats();

        // Reset input
        taskInput.value = '';
        dueDateInput.value = '';
        taskInput.focus();
    }

    function renderTasks() {
        taskList.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });

        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'empty-message';
            emptyMessage.textContent = currentFilter === 'active' ? 'No active tasks!' : 
                                      currentFilter === 'completed' ? 'No completed tasks!' : 'No tasks yet!';
            taskList.appendChild(emptyMessage);
            return;
        }

        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = 'task-item';
            taskItem.dataset.id = task.id;

            taskItem.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
                    <span class="task-priority priority-${task.priority}">${task.priority}</span>
                    ${task.dueDate ? `<span class="task-due"><i class="far fa-calendar-alt"></i> ${formatDate(task.dueDate)}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="edit-btn" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" title="Delete"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;

            const checkbox = taskItem.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

            const editBtn = taskItem.querySelector('.edit-btn');
            editBtn.addEventListener('click', () => editTask(task.id));

            const deleteBtn = taskItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(taskItem);
        });
    }

    function toggleTaskCompletion(id) {
        const task = tasks.find(t => t.id === id);
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }

    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        const newText = prompt('Edit your task:', task.text);
        
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            saveTasks();
            renderTasks();
        }
    }

    function deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
        }
    }

    function filterTasks(filter) {
        currentFilter = filter;
        
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        renderTasks();
    }

    function clearCompletedTasks() {
        if (confirm('Are you sure you want to clear all completed tasks?')) {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
            updateStats();
        }
    }

    function updateStats() {
        totalTasksSpan.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
        const completedCount = tasks.filter(t => t.completed).length;
        completedTasksSpan.textContent = `${completedCount} done`;
    }

    function saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(tasks));
    }

    function loadTasks() {
        const savedTasks = localStorage.getItem('todo-tasks');
        tasks = savedTasks ? JSON.parse(savedTasks) : [];
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    function exportTasks() {
        const dataStr = JSON.stringify(tasks, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        
        const exportName = `todo-tasks_${new Date().toISOString().slice(0, 10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportName);
        linkElement.click();
    }

    function importTasks() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json';
        
        fileInput.onchange = e => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = event => {
                try {
                    const importedTasks = JSON.parse(event.target.result);
                    
                    if (!Array.isArray(importedTasks)) {
                        throw new Error('Invalid data format');
                    }
                    
                    if (confirm(`Import ${importedTasks.length} task(s)? This will replace your current tasks.`)) {
                        tasks = importedTasks;
                        saveTasks();
                        renderTasks();
                        updateStats();
                    }
                } catch (error) {
                    alert('Error importing tasks: Invalid file format');
                }
            };
            reader.readAsText(file);
        };
        
        fileInput.click();
    }
});
