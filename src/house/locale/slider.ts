export const sliderEn = {
  from: (name: string) => `${name}, from`,
  to: (name: string) => `${name}, to`,
};

export const sliderEs: typeof sliderEn = {
  from: (name) => `${name}, desde`,
  to: (name) => `${name}, hasta`,
};

export const sliderCa: typeof sliderEn = {
  from: (name) => `${name}, des de`,
  to: (name) => `${name}, fins a`,
};
