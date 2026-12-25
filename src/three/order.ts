export const bringToFront = (order: number[], card: number) => [card, ...order.filter((c) => c !== card)];

export const sendToBack = ([front, ...rest]: number[]) => [...rest, front];
