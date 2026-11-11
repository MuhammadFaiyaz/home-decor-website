// Joins class names and skips falsy values
// cn('a', false && 'b', 'c') => 'a c'
export  const cn = (...classes) => classes.filter(Boolean).join(' ')