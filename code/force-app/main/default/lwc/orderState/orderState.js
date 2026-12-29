import { defineState } from '@lwc/state';

// A state manager: data, calculated values and actions in one place
export default defineState(({ atom, computed, setAtom }) => {
    // atom = one piece of state
    const items = atom([]);

    // computed = a value that follows its atoms
    const total = computed([items], (list) =>
        list.reduce((sum, item) => sum + item.price, 0)
    );

    // action = a function that changes state with setAtom
    const addItem = (item) => {
        setAtom(items, [...items.value, item]);
    };
    const clear = () => {
        setAtom(items, []);
    };

    // Only the returned parts are visible to components
    return { items, total, addItem, clear };
});
