# System Patterns: Car Simulator

## 1. System Architecture

The car simulator is a simple, client-side application that runs entirely in the browser. It consists of three main components:

-   **HTML:** Provides the basic structure of the application, including the canvas element for rendering.
-   **CSS:** Styles the application, ensuring a clean and user-friendly interface.
-   **JavaScript:** Contains the core logic of the simulator, including the car's physics, controls, and rendering.

## 2. Key Technical Decisions

-   **Canvas API:** The HTML5 Canvas API is used for rendering the car and its environment. This provides a flexible and powerful way to create 2D graphics.
-   **Object-Oriented Programming:** The JavaScript code is organized using classes, such as `Car` and `Controls`. This promotes code reusability and makes the codebase easier to maintain.
-   **Animation Loop:** A `requestAnimationFrame` loop is used to update and draw the game state, ensuring smooth and efficient animation.

## 3. Design Patterns

-   **State Management:** The state of the car (e.g., position, speed, angle) is managed within the `Car` class. This encapsulates the car's data and behavior in a single object.
-   **Event Handling:** Keyboard events are used to control the car. The `Controls` class listens for `keydown` and `keyup` events to update the car's state.
