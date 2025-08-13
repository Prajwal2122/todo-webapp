#!/bin/bash

TODO_FILE="$HOME/.todo/tasks.db"
mkdir -p "$HOME/.todo"

# Initialize SQLite database if not exists
if [ ! -f "$TODO_FILE" ]; then
    sqlite3 "$TODO_FILE" "CREATE TABLE tasks (id INTEGER PRIMARY KEY, task TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, completed INTEGER DEFAULT 0);"
fi

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

show_menu() {
    clear
    echo -e "${YELLOW}====================${NC}"
    echo -e "${GREEN}   To-Do List CLI   ${NC}"
    echo -e "${YELLOW}====================${NC}"
    echo -e "1. Add Task"
    echo -e "2. View Active Tasks"
    echo -e "3. Mark Task Complete"
    echo -e "4. View Completed Tasks"
    echo -e "5. Delete Task"
    echo -e "6. Search Tasks"
    echo -e "7. Exit"
    echo -e "${YELLOW}====================${NC}"
}

add_task() {
    read -p "Enter task: " task
    if [ -z "$task" ]; then
        echo -e "${RED}Task cannot be empty!${NC}"
    else
        sqlite3 "$TODO_FILE" "INSERT INTO tasks (task) VALUES ('$task');"
        echo -e "${GREEN}Task added!${NC}"
    fi
    sleep 1
}

view_tasks() {
    echo -e "\n${YELLOW}Active Tasks:${NC}"
    sqlite3 "$TODO_FILE" "SELECT id, task FROM tasks WHERE completed = 0;" | awk -F'|' '{printf "%s. %s\n", $1, $2}'
}

view_completed() {
    echo -e "\n${GREEN}Completed Tasks:${NC}"
    sqlite3 "$TODO_FILE" "SELECT id, task FROM tasks WHERE completed = 1;" | awk -F'|' '{printf "%s. %s\n", $1, $2}'
}

complete_task() {
    view_tasks
    read -p "Enter task ID to mark complete: " id
    sqlite3 "$TODO_FILE" "UPDATE tasks SET completed = 1 WHERE id = $id;"
    echo -e "${GREEN}Task marked complete!${NC}"
    sleep 1
}

delete_task() {
    view_tasks
    read -p "Enter task ID to delete: " id
    sqlite3 "$TODO_FILE" "DELETE FROM tasks WHERE id = $id;"
    echo -e "${RED}Task deleted!${NC}"
    sleep 1
}

search_tasks() {
    read -p "Enter search query: " query
    sqlite3 "$TODO_FILE" "SELECT id, task FROM tasks WHERE task LIKE '%$query%
%';" | awk -F'|' '{printf "%s. %s\n", $1, $2}'
    echo -e "${YELLOW}Search Results:${NC}"
    }
search_tasks() {
    echo -e "\n${YELLOW}Search Tasks${NC}"
    echo -e "1. Search by task name"
    echo -e "2. Search by task description"
    echo -e "3. Search by task due date"
    echo -e "${YELLOW}-------------------${NC}"
    read -p "Choose search option (1-3): " search_option
    case $search_option in
        1) search_by_name ;;
        2) search_by_description ;;
        3) search_by_due_date ;;
        *) echo -e "${RED}Invalid option. Returning to main menu.${NC}"; sleep 1 ;;
    esac
}       

# Main loop
while true; do
clear
echo -e "${BLUE}TODO List App${NC}"
echo -e "${YELLOW}-------------------${NC}"
echo -e "${GREEN}1. Add Task${NC}"
echo -e "${GREEN}2. View Active Tasks${NC}"
echo -e "${GREEN}3. Mark Task Complete${NC}"
echo -e "${GREEN}4. View Completed Tasks${NC}"
echo -e "${GREEN}5. Delete Task${NC}"
echo -e "${GREEN}6. Search Tasks${NC}"
echo -e "${GREEN}7. Exit${NC}"
    echo -e "${YELLOW}-------------------${NC}"
    read -p "Choose an option: " option
    clear
    show_menu
    read -p "Choose an option (1-7): " option
    case $option in
        1) add_task ;;
        2) view_tasks ;;
        3) complete_task ;;
        4) view_completed ;;
        5) delete_task ;;
        6) search_tasks ;;
        7) echo -e "${GREEN}Goodbye!${NC}"; exit 0 ;;
        *) echo -e "${RED}Invalid option. Try again.${NC}"; sleep 1 ;;
    esac
done