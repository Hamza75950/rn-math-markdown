module.exports = {
  createElement: () => null,
  createContext: () => ({ Provider: null, Consumer: null }),
  useContext: () => ({}),
  useMemo: (fn) => fn(),
  useCallback: (fn) => fn,
  useState: (init) => [init, () => {}],
  useEffect: () => {},
  Component: class Component {},
};
