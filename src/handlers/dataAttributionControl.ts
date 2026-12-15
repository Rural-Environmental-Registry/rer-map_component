import L from 'leaflet'

const BUTTON_CLASS = 'mapa-data-attribution__button'
const PANEL_CLASS = 'mapa-data-attribution__panel'
const BODY_CLASS = 'mapa-data-attribution__body'
const HOST_CLASS = 'mapa-data-attribution-host'

/** Botão de informação dentro da barra de citação do Leaflet. */
export default class DataAttributionControl {
  private readonly _map: L.Map
  private _button: HTMLButtonElement | null = null
  private _body: HTMLElement | null = null
  private _panel: HTMLElement | null = null
  private _text = ''
  private readonly _onMapClick = (): void => {
    this.close()
  }
  private readonly _onLayersChanged = (): void => {
    this.attach()
  }

  constructor(map: L.Map) {
    this._map = map
  }

  setText(html?: string): void {
    this.close()
    const next = html?.trim() ?? ''
    this._text = next

    if (!next) {
      this.remove()
      return
    }

    this.ensure()
    if (this._body) {
      this._body.innerHTML = next
    }
    this.attach()
  }

  private ensure(): void {
    if (this._button) return

    const button = L.DomUtil.create('button', BUTTON_CLASS) as HTMLButtonElement
    button.type = 'button'
    button.textContent = 'i'
    button.setAttribute('aria-label', 'Data attribution')
    button.setAttribute('aria-expanded', 'false')

    const panel = L.DomUtil.create('div', PANEL_CLASS)
    panel.hidden = true

    const title = L.DomUtil.create('p', 'mapa-data-attribution__title', panel)
    title.textContent = 'Data attribution'

    const body = L.DomUtil.create('div', BODY_CLASS, panel)

    L.DomEvent.on(button, 'click', (event: Event) => {
      L.DomEvent.stop(event)
      this.toggle()
    })

    this._button = button
    this._panel = panel
    this._body = body
    this._map.on('click', this._onMapClick)
    this._map.on('layeradd layerremove', this._onLayersChanged)
  }

  private attach(): void {
    if (!this._button || !this._panel) return

    const bar = this._map.getContainer().querySelector('.leaflet-control-attribution')
    if (!bar) return

    bar.classList.add(HOST_CLASS)
    bar.append(this._button, this._panel)
  }

  private toggle(): void {
    if (!this._panel || !this._button) return
    if (this._panel.hidden) {
      this._panel.hidden = false
      this._button.setAttribute('aria-expanded', 'true')
      return
    }
    this.close()
  }

  private close(): void {
    if (!this._panel || !this._button) return
    this._panel.hidden = true
    this._button.setAttribute('aria-expanded', 'false')
  }

  private remove(): void {
    const bar = this._map.getContainer().querySelector('.leaflet-control-attribution')
    bar?.classList.remove(HOST_CLASS)
    this._button?.remove()
    this._panel?.remove()
    this._button = null
    this._panel = null
    this._body = null
    this._map.off('click', this._onMapClick)
    this._map.off('layeradd layerremove', this._onLayersChanged)
  }
}
