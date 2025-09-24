'use client';

import { useState, useEffect } from 'react';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

type FilterType = 'all' | 'active' | 'completed';

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  // โหลดข้อมูลจาก localStorage เมื่อ component mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('todo-tasks');
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks).map((task: Task & { createdAt: string }) => ({
          ...task,
          createdAt: new Date(task.createdAt)
        }));
        setTasks(parsedTasks);
      } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
      }
    }
  }, []);

  // บันทึกข้อมูลลง localStorage เมื่อ tasks เปลี่ยนแปลง
  useEffect(() => {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // เพิ่ม Task ใหม่
  const addTask = () => {
    if (inputValue.trim() !== '') {
      const newTask: Task = {
        id: Date.now(),
        text: inputValue.trim(),
        completed: false,
        createdAt: new Date(),
      };
      setTasks([...tasks, newTask]);
      setInputValue('');
    }
  };

  // เปลี่ยนสถานะ Task
  const toggleTask = (id: number) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // ลบ Task
  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  // ลบ Task ที่เสร็จแล้วทั้งหมด
  const clearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed));
  };

  // เปลี่ยนสถานะทั้งหมด
  const toggleAll = () => {
    const allCompleted = tasks.every(task => task.completed);
    setTasks(tasks.map(task => ({ ...task, completed: !allCompleted })));
  };

  // กรอง Tasks ตาม filter
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; // 'all'
  });

  // นับจำนวน Task ที่ยังไม่เสร็จ
  const activeTasks = tasks.filter(task => !task.completed).length;

  // จัดการการกด Enter ในฟอร์ม
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-md mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-white/20">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-lg">✓</span>
            </div>
            <h1 className="text-2xl font-bold">To-Do List</h1>
          </div>
          <p className="text-center text-blue-100 mt-2 text-sm">จัดการงานของคุณอย่างมีประสิทธิภาพ</p>
        </div>

        {/* Form สำหรับเพิ่ม Task */}
        <div className="p-6 border-b">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="เพิ่มงานใหม่..."
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200 hover:shadow-md"
            />
            <button
              onClick={addTask}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              เพิ่ม
            </button>
          </div>
          
          {/* ปุ่มฟังก์ชันขั้นสูง */}
          {tasks.length > 0 && (
            <div className="flex gap-2 justify-between">
              <button
                onClick={toggleAll}
                className="px-4 py-2 text-sm bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-xl hover:from-gray-200 hover:to-gray-300 transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105"
              >
                {tasks.every(task => task.completed) ? '↩️ ยกเลิกทั้งหมด' : '✅ เสร็จทั้งหมด'}
              </button>
              {tasks.some(task => task.completed) && (
                <button
                  onClick={clearCompleted}
                  className="px-4 py-2 text-sm bg-gradient-to-r from-red-100 to-red-200 text-red-700 rounded-xl hover:from-red-200 hover:to-red-300 transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105"
                >
                  🗑️ ลบที่เสร็จแล้ว
                </button>
              )}
            </div>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-blue-50">
          <div className="flex justify-center gap-1 bg-white/50 rounded-xl p-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                  : 'text-gray-700 hover:bg-white/80 hover:shadow-sm'
              }`}
            >
              📋 ทั้งหมด
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'active'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                  : 'text-gray-700 hover:bg-white/80 hover:shadow-sm'
              }`}
            >
              ⏳ ที่ยังไม่เสร็จ
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'completed'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                  : 'text-gray-700 hover:bg-white/80 hover:shadow-sm'
              }`}
            >
              ✅ ที่เสร็จแล้ว
            </button>
          </div>
        </div>

        {/* Task List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredTasks.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-6xl mb-4">
                {filter === 'all' && '📝'}
                {filter === 'active' && '⏳'}
                {filter === 'completed' && '🎉'}
              </div>
              <p className="text-gray-500 text-lg">
                {filter === 'all' && 'ยังไม่มีงานในรายการ'}
                {filter === 'active' && 'ไม่มีงานที่ยังไม่เสร็จ'}
                {filter === 'completed' && 'ไม่มีงานที่เสร็จแล้ว'}
              </p>
              <p className="text-gray-400 text-sm mt-2">
                {filter === 'all' && 'เริ่มต้นเพิ่มงานแรกของคุณ!'}
                {filter === 'active' && 'งานทั้งหมดเสร็จแล้ว!'}
                {filter === 'completed' && 'ลองทำงานให้เสร็จดูสิ!'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {filteredTasks.map((task, index) => (
                <li 
                  key={task.id} 
                  className="group p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 transform hover:scale-[1.02]"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        className="w-5 h-5 text-blue-600 rounded-lg focus:ring-blue-500 focus:ring-2 transition-all duration-200"
                      />
                      {task.completed && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <span
                      className={`flex-1 transition-all duration-300 ${
                        task.completed
                          ? 'text-gray-500 line-through opacity-75'
                          : 'text-gray-900'
                      }`}
                    >
                      {task.text}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="px-3 py-1 text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200 hover:shadow-md transform hover:scale-105 opacity-0 group-hover:opacity-100"
                    >
                      🗑️
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer - แสดงจำนวน Task ที่ยังไม่เสร็จ */}
        <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 border-t">
          <div className="text-center">
            <p className={`text-lg font-medium transition-all duration-300 ${
              activeTasks === 0 
                ? 'text-green-600' 
                : 'text-gray-600'
            }`}>
              {activeTasks === 0 
                ? '🎉 งานทั้งหมดเสร็จแล้ว!' 
                : `⏳ เหลืองานอีก ${activeTasks} รายการ`
              }
            </p>
            {tasks.length > 0 && (
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${tasks.length > 0 ? ((tasks.length - activeTasks) / tasks.length) * 100 : 0}%` 
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {tasks.length > 0 ? Math.round(((tasks.length - activeTasks) / tasks.length) * 100) : 0}% เสร็จแล้ว
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
