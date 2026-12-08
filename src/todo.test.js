import {
  createTask,
  // раскомментируйте по мере реализации:
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
} from "./todo";

// ============================================================
// ОБРАЗЕЦ: так тестируется createTask. Повторите приём для остальных.
// ============================================================
describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => createTask(bad)).toThrow("Название задачи обязательно");
    }
  );
});

// ============================================================
// ВАША РАБОТА. Пишите по TDD: сначала красный тест, потом код в todo.js.
// Подсказки — какие техники где применить:
//
// toggleTask      → toEqual + проверка иммутабельности (исходная задача не изменилась)
// addTask         → toEqual на новый массив
// removeTask      → toEqual на массив без удалённой
// findTask        → toBeDefined / toBeUndefined
// countActive     → toBe(число); проверьте пустой и смешанный список
// summarizeTasks  → toMatchSnapshot
// loadTasks       → мок api (jest.fn().mockResolvedValue), await, toHaveBeenCalledTimes;
//                   ошибка сети: mockRejectedValue + rejects.toThrow
// scheduleAutosave→ jest.useFakeTimers(); not.toHaveBeenCalled() до прокрутки;
//                   advanceTimersByTime; toHaveBeenCalledWith; useRealTimers() в afterEach;
//                   отдельно проверьте задержку ПО УМОЛЧАНИЮ (вызов без delay) — иначе
//                   ветка default-параметра останется непокрытой!
// ============================================================

test("toggles task without mutation", () => {
    const task = { title: "Learn Jest", done: true };

    const result = toggleTask(task);

    expect(result).toEqual({ title: "Learn Jest", done: false });
    expect(task).toEqual({ title: "Learn Jest", done: true });
    expect(result).not.toBe(task);
});

describe("addTask", () => {
  
    test("добавить задачу в новый массив", () => {
        const tasks = [
            { title: "Learn SQL", done: false }
        ];

        const result = addTask(tasks, "Learn Jest");

        expect(result).toEqual([
            { title: "Learn SQL", done: false },
            { title: "Learn Jest", done: false }
        ]);

        expect(tasks).toEqual([
            { title: "Learn SQL", done: false }
        ]);

        expect(result).not.toBe(tasks);
    });
});


test("removes task without mutation", () => {

  const tasks = [
  { title: "Learn SQL", done: false },
  { title: "Learn Jest", done: false }
    ];

  const result = removeTask(tasks, "Learn SQL")

  expect(result).toEqual([
  { title: "Learn Jest", done: false }
    ]);

  expect(tasks).toEqual([
     {title: "Learn SQL", done: false },
      { title: "Learn Jest", done: false }
        ]);

        expect(result).not.toBe(tasks)
  });


describe("findTask", () => {
  const tasks = [
    { title: "Learn SQL", done: false },
    { title: "Learn Jest", done: false }
  ];
  
  test("находит существующую задачу", () => {
    const result = findTask(tasks, "Learn SQL")
    expect (result).toBeDefined()
    expect(result).toEqual({ title: "Learn SQL", done: false })
  });

  test("возвращает undefined для несуществующей задачи", () => {
    const result = findTask(tasks, "Learn Python")
    expect(result).toBeUndefined()
  })
})


test('посчитать активные задачи', () => {
  const tasks = [
    { title: "Learn SQL", done: false },
    { title: "Learn Jest", done: false }
  ]
  expect(countActive(tasks)).toBe(2);
})

  test("возвращает 0 для пустого массива", () => {
        expect(countActive([])).toBe(0)
    })


test('summarizeTasks', ()=>{
  const tasks = [
    { title: "Learn SQL", done: false },
    { title: "Learn Jest", done: true },
    ];

    expect(summarizeTasks(tasks)).toMatchSnapshot();
})

describe("loadTasks", () => {
  test("loads tasks from API", async () => {

    const api = {
      fetchTitles: jest.fn().mockResolvedValue([
        "Learn SQL",
        "Learn Jest"
        ])
      };

    const result = await loadTasks(api);

      expect(result).toEqual([
        { title: "Learn SQL", done: false },
        { title: "Learn Jest", done: false }
      ]);

    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
    });
});


describe("scheduleAutosave", () => {
    afterEach(() => {
        jest.useRealTimers();
    });

    test("сохранение с указанной задержкой", () => {
        jest.useFakeTimers();

        const storage = { save: jest.fn() };
        const tasks = [
            { title: "Learn SQL", done: false }
        ];

        scheduleAutosave(storage, tasks, 500);

        expect(storage.save).not.toHaveBeenCalled();

        jest.advanceTimersByTime(500);

        expect(storage.save).toHaveBeenCalledWith(tasks);
    });

    test("сохранение с задержкой по умолчанию", () => {
        jest.useFakeTimers();

        const storage = { save: jest.fn() };
        const tasks = [];

        scheduleAutosave(storage, tasks);

        jest.advanceTimersByTime(999);

        expect(storage.save).not.toHaveBeenCalled();

        jest.advanceTimersByTime(1);

        expect(storage.save).toHaveBeenCalledWith(tasks);
    });
});