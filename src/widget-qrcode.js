import QRCode from './module/qrcode.js';
import Draw from './module/draw.js';
import styleText from './style/default.css';

class WidgetQRCode extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({mode:'open'});
        this._onVisibility = () => {
            !document.hidden && this.isConnected && this.drawQRCode();
        };
    }
    static get observedAttributes(){
        return ['value','template','level','width','height','logo','text','text-color','text-stroke','foreground-image','background-image','foreground-color','background-color','inner-color','outer-color'];
    }
    get value(){
        return this.getAttribute('value')||'https://passer-by.com/';
    }
    set value(value){
        this.setAttribute('value',value);
    }
    get template(){
        return this.getAttribute('template')||'default';
    }
    set template(value){
        this.setAttribute('template',value);
    }
    get level(){
        return this.getAttribute('level')||'H';
    }
    set level(value){
        this.setAttribute('level',value);
    }
    get width(){
        return +this.getAttribute('width')||0;
    }
    set width(value){
        this.setAttribute('width',value);
    }
    get height(){
        return +this.getAttribute('height')||0;
    }
    set height(value){
        this.setAttribute('height',value);
    }
    get logo(){
        return this.getAttribute('logo')||'';
    }
    set logo(value){
        this.setAttribute('logo',value);
    }
    get text(){
        return this.getAttribute('text')||'';
    }
    set text(value){
        this.setAttribute('text',value);
    }
    get textColor(){
        return this.getAttribute('text-color')||'';
    }
    set textColor(value){
        this.setAttribute('text-color',value);
    }
    get textStroke(){
        return this.getAttribute('text-stroke')||'';
    }
    set textStroke(value){
        this.setAttribute('text-stroke',value);
    }
    get foregroundImage(){
        return this.getAttribute('foreground-image')||'';
    }
    set foregroundImage(value){
        this.setAttribute('foreground-image',value);
    }
    get backgroundImage(){
        return this.getAttribute('background-image')||'';
    }
    set backgroundImage(value){
        this.setAttribute('background-image',value);
    }
    get foregroundColor(){
        return this.getAttribute('foreground-color')||'';
    }
    set foregroundColor(value){
        this.setAttribute('foreground-color',value);
    }
    get backgroundColor(){
        return this.getAttribute('background-color')||'';
    }
    set backgroundColor(value){
        this.setAttribute('background-color',value);
    }
    get innerColor(){
        return this.getAttribute('inner-color')||'';
    }
    set innerColor(value){
        this.setAttribute('inner-color',value);
    }
    get outerColor(){
        return this.getAttribute('outer-color')||'';
    }
    set outerColor(value){
        this.setAttribute('outer-color',value);
    }
    attributeChangedCallback(name, oldValue, newValue){
        if(oldValue!=newValue){
            this.context&&this.drawQRCode();
        }
    }
    connectedCallback () {
        let _ = this;
        const width = this.getAttribute('width')||300;
        const height = this.getAttribute('height')||300;
        // 节点
        _.render();
        // 模板：宿主尺寸与默认样式合并成一份文本
        // 必须在 render 之后挂载，render 里的 innerHTML 会把已插入的 <style> 清掉
        _.mountStyle(`:host{
            --width: ${width}px;
            --height: ${height}px;
            width: var(--width, 300px);
            height: var(--height, 300px);
        }` + styleText);
        _.resize();
        // Safari/Edge 切换tab后画布内容被清空问题
        if(/Edg\/|Version\/[\d.]+.*Safari/.test(navigator.userAgent)){
            document.addEventListener('visibilitychange',_._onVisibility);
        }
    }
    disconnectedCallback () {
        document.removeEventListener('visibilitychange',this._onVisibility);
    }
    // 渐进增强：支持可构造样式表（Chrome 73+/Safari 16.4+/Firefox 101+）时用 adoptedStyleSheets，
    // 不支持或赋值未生效时退回 <style> 文本，避免宿主拿不到 :host 宽高导致画布塌成 0（二维码空白）
    // 若从外部单独调用 render()，需要再调一次 mountStyle() 重新挂载样式
    mountStyle(cssText){
        let _ = this;
        let mounted = false;
        try{
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(cssText);
            _.shadowRoot.adoptedStyleSheets = [sheet];
            mounted = _.shadowRoot.adoptedStyleSheets.length===1&&sheet.cssRules.length>0;
        }catch(e){
            mounted = false;
        }
        if(!mounted){
            const $style = document.createElement('style');
            $style.textContent = cssText;
            _.shadowRoot.appendChild($style);
        }
    }
    render(parser){
        let _ = this;
        _.shadowRoot.innerHTML = `<div class="mod-qrcode">
            <canvas></canvas>
        </div>`;
        _.$module = _.shadowRoot.querySelector('.mod-qrcode');
        _.$canvas = _.$module.querySelector('canvas');
        _.context = _.$canvas.getContext('2d');

        if (typeof ResizeObserver !== 'undefined') {
            let observer = new ResizeObserver(() => {
                _.resize();
            });
            observer.observe(_);
        }
    }
    resize(){
        let _ = this;
        // Safari 下宿主为 height:auto（配合 aspect-ratio）或处于 display:none 容器时，
        // getComputedStyle 会返回 'auto'，故优先取布局实测值，仍拿不到则退回属性默认值，
        // 避免画布尺寸为 0 且 ResizeObserver 不再触发导致二维码一直空白
        let rect = _.getBoundingClientRect();
        let clientSize = Math.max(rect.width,rect.height);
        if(!(clientSize>0)){
            let style = window.getComputedStyle(_);
            clientSize = Math.max(parseInt(style.width,10),parseInt(style.height,10));
        }
        if(!(clientSize>0)){
            clientSize = Math.max(_.width,_.height,300);
        }
        _.$canvas.width = Math.round(clientSize*2);
        _.$canvas.height = Math.round(clientSize*2);
        _.drawQRCode();
    }
    drawQRCode(){
        let _ = this;
        let level =_.logo?'H':_.level;
        let data = QRCode(_.value, level);
        _.context.clearRect(0,0,_.$canvas.width,_.$canvas.height);
        (Draw[_.template]||Draw['default'])(_.context, data, {
            'foregroundImage':_.foregroundImage,
            'backgroundImage':_.backgroundImage,
            'foregroundColor':_.foregroundColor,
            'backgroundColor':_.backgroundColor,
            'innerColor':_.innerColor,
            'outerColor':_.outerColor,
            'logo':_.logo,
            'text':_.text,
            'textColor':_.textColor,
            'textStroke':_.textStroke
        });
    }
}

if(!customElements.get('widget-qrcode')){
    customElements.define('widget-qrcode', WidgetQRCode);
}
