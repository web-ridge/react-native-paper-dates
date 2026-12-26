const rtl = require('@testing-library/react-native/dist/index.js')
const { LocaleProvider } = require('react-native-paper')

function render(ui, options) {
  const { wrapper: Wrapper, ...rest } = options || {}
  return rtl.render(ui, {
    ...rest,
    wrapper: ({ children }) => (
      <LocaleProvider direction="ltr">
        {Wrapper ? <Wrapper>{children}</Wrapper> : children}
      </LocaleProvider>
    ),
  })
}

module.exports = new Proxy(rtl, {
  get(target, prop, receiver) {
    if (prop === 'render') return render
    return Reflect.get(target, prop, receiver)
  },
})
