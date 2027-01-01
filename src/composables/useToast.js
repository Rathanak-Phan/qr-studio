import { ref } from "vue";

const toasts = ref([]);

export function useToast() {
  function showToast(message, type = "success", duration = 2600) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    toasts.value.push({ id, message, type });
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, duration);
  }

  return { toasts, showToast };
}
