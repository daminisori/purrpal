/**
 * PurrPal Event Bus (Mediator Pattern)
 * Enables decoupled pub/sub communication between Sensors, Tasks, and OLED.
 */

class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  /**
   * Subscribe to an event
   * @param {string} eventName 
   * @param {Function} callback 
   */
  on(eventName, callback) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(callback);
    return () => this.off(eventName, callback);
  }

  /**
   * Unsubscribe from an event
   */
  off(eventName, callback) {
    if (this.listeners.has(eventName)) {
      this.listeners.get(eventName).delete(callback);
    }
  }

  /**
   * Broadcast an event with data
   * @param {string} eventName 
   * @param {any} data 
   */
  emit(eventName, data) {
    if (this.listeners.has(eventName)) {
      for (const callback of this.listeners.get(eventName)) {
        try {
          callback(data);
        } catch (err) {
          console.error(`[EventBus Error on "${eventName}"]:`, err);
        }
      }
    }
  }
}

// Global Singleton Event Bus instance
window.PurrBus = new EventBus();
