import { LightningElement } from 'lwc';

class Shape {
    constructor(name) {
        this.name = name;
    }
    area() {
        return 0;
    }
    describe() {
        return `${this.name}: ${this.area()}`;
    }
}

class Rectangle extends Shape {
    #width; // private field: only this class can read it
    #height;

    constructor(width, height) {
        super('Rectangle'); // call the parent constructor first
        this.#width = width;
        this.#height = height;
    }
    area() {
        return this.#width * this.#height;
    }
    static square(size) {
        return new Rectangle(size, size);
    }
}

export default class JsClasses extends LightningElement {
    get descriptions() {
        return [new Rectangle(4, 5), Rectangle.square(3)].map((shape) =>
            shape.describe()
        );
    }
}
