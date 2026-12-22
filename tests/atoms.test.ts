import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseOverlay from '~/components/atoms/BaseOverlay.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'

describe('BaseButton', () => {
  it('slot ve varyant sınıfını render eder', () => {
    const w = mount(BaseButton, { props: { variant: 'danger', size: 'lg' }, slots: { default: 'Sil' } })
    expect(w.text()).toBe('Sil')
    expect(w.classes()).toContain('btn--danger')
    expect(w.classes()).toContain('btn--lg')
    expect(w.attributes('type')).toBe('button')
  })
  it('loading iken devre dışıdır ve aria-busy verir', () => {
    const w = mount(BaseButton, { props: { loading: true } })
    expect(w.attributes('disabled')).toBeDefined()
    expect(w.attributes('aria-busy')).toBe('true')
  })
})

describe('BaseInput', () => {
  it('v-model günceller', async () => {
    const w = mount(BaseInput, { props: { modelValue: '', 'onUpdate:modelValue': (v: string) => w.setProps({ modelValue: v }) } })
    await w.find('input').setValue('merhaba')
    expect(w.props('modelValue')).toBe('merhaba')
  })
  it('invalid iken aria-invalid verir', () => {
    expect(mount(BaseInput, { props: { invalid: true } }).attributes('aria-invalid')).toBe('true')
  })
})

describe('BaseSelect', () => {
  it('seçenekleri ve placeholder render eder', () => {
    const w = mount(BaseSelect, { props: { options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], placeholder: 'Seç' } })
    expect(w.findAll('option')).toHaveLength(3)
  })
})

describe('BaseCheckbox / BaseRadio', () => {
  it('checkbox v-model boolean günceller', async () => {
    const w = mount(BaseCheckbox, { props: { modelValue: false, 'onUpdate:modelValue': (v: boolean) => w.setProps({ modelValue: v }) }, slots: { default: 'Kabul' } })
    await w.find('input').setValue(true)
    expect(w.props('modelValue')).toBe(true)
    expect(w.text()).toContain('Kabul')
  })
  it('radio seçildiğinde değeri yayar', async () => {
    const w = mount(BaseRadio, { props: { modelValue: 'x', value: 'y', 'onUpdate:modelValue': (v: string | number | undefined): void => { void w.setProps({ modelValue: v }) } } })
    await w.find('input').setValue(true)
    expect(w.props('modelValue')).toBe('y')
  })
})

describe('BaseBadge / BaseTag', () => {
  it('badge varyant sınıfı', () => {
    expect(mount(BaseBadge, { props: { variant: 'success' }, slots: { default: 'Satışta' } }).classes()).toContain('badge--success')
  })
  it('tag kaldırılabilirse remove yayar', async () => {
    const w = mount(BaseTag, { props: { label: 'Bursa', removable: true } })
    await w.find('button').trigger('click')
    expect(w.emitted('remove')).toHaveLength(1)
  })
})

describe('BaseIcon', () => {
  it('etiket yoksa aria-hidden, varsa role=img', () => {
    expect(mount(BaseIcon, { props: { name: 'search' } }).attributes('aria-hidden')).toBe('true')
    expect(mount(BaseIcon, { props: { name: 'cart', label: 'Sepet' } }).attributes('role')).toBe('img')
  })
  it('SVG içeriği üretir', () => {
    expect(mount(BaseIcon, { props: { name: 'heart' } }).html()).toContain('<path')
  })
})

describe('BaseRating', () => {
  it('kısmi dolum yüzdesi hesaplar (4.5 → %90)', () => {
    const w = mount(BaseRating, { props: { value: 4.5, count: 12 } })
    expect(w.find('.rating__row--full').attributes('style')).toContain('90%')
    expect(w.text()).toContain('(12)')
  })
  it('etkileşimli modda puan yayar', async () => {
    const w = mount(BaseRating, { props: { value: 0, readonly: false } })
    await w.findAll('button')[3].trigger('click')
    expect(w.emitted('update:value')?.[0]).toEqual([4])
  })
})

describe('BasePrice', () => {
  it('TL formatlar', () => {
    const text = mount(BasePrice, { props: { amount: 1250 } }).text()
    expect(text).toMatch(/1\.250/)
    expect(text).toMatch(/₺/)
  })
  it('eski fiyat yalnızca indirimliyse görünür', () => {
    expect(mount(BasePrice, { props: { amount: 100, old: 150 } }).find('s').exists()).toBe(true)
    expect(mount(BasePrice, { props: { amount: 100, old: 80 } }).find('s').exists()).toBe(false)
  })
})

describe('BaseImage / BaseAvatar / BaseSpinner', () => {
  it('görsel yüklenemezse yedek gösterir', async () => {
    const w = mount(BaseImage, { props: { src: 'x.jpg', alt: 'Afiş' } })
    await w.find('img').trigger('error')
    expect(w.find('img').exists()).toBe(false)
    expect(w.find('[role="img"]').attributes('aria-label')).toBe('Afiş')
  })
  it('avatar baş harfleri üretir', () => {
    expect(mount(BaseAvatar, { props: { name: 'elif yalın' } }).text()).toContain('EY')
  })
  it('spinner erişilebilir etiket taşır', () => {
    expect(mount(BaseSpinner).text()).toBe('Yükleniyor')
  })
})

describe('BaseOverlay', () => {
  it('kapalıyken içerik yok, arka plana tıklayınca close yayar', async () => {
    const closed = mount(BaseOverlay, { props: { open: false }, slots: { default: '<p>içerik</p>' } })
    expect(closed.html()).not.toContain('içerik')
    const open = mount(BaseOverlay, { props: { open: true }, slots: { default: '<p>içerik</p>' } })
    await open.find('.overlay').trigger('click')
    expect(open.emitted('close')).toHaveLength(1)
  })
})
