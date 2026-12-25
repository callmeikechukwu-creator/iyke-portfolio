const hello = "Hi Ikechukwu, I came across your website and would like to talk.";

export const options = [
  { id: "form", label: "Contact form", hint: "Fill it in and send me a message", href: "", line: true, icon: "M4 14v-2a8 8 0 0 1 16 0v2M3 15a2 2 0 0 1 4 0v2a2 2 0 0 1-4 0zM17 15a2 2 0 0 1 4 0v2a2 2 0 0 1-4 0zM19 19c0 1.6-1.800 2.500-5 2.500" },
  { id: "wa", label: "WhatsApp", hint: "Chat with me now", href: `https://wa.me/2348078800552?text=${encodeURIComponent(hello)}`, line: true, icon: "M3 21l1.400-4.600A9 9 0 1 1 7.800 19.700zM9 8c-1 3 4 8 7 7l.5-1.500-2.500-1-1 1c-1.500-.7-2.300-1.500-3-3l1-1-1-2z" },
  { id: "x", label: "X", hint: "Follow and say hello", href: "https://x.com/AlaetoIkechukwu", line: false, icon: "M17.800 3h3.100l-6.700 7.700L22 21h-6.200l-4.800-6.300L5.400 21H2.300l7.200-8.200L2 3h6.300l4.400 5.800zm-1.100 16.200h1.700L7.400 4.700H5.600z" },
];
