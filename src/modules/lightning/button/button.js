import { LightningElement, api } from 'lwc';

export default class LightningButton extends LightningElement {
    @api label = '';
    @api variant = 'neutral'; // neutral, brand, outline-brand, destructive, text, etc.
    @api type = 'button'; // button, submit, reset
    @api disabled = false;
    @api iconName = '';
    @api iconPosition = 'left'; // left, right
    @api size = ''; // small, medium, large
    @api stretch = false;
    @api title = '';
    @api ariaLabel = '';
    @api name = '';
    @api value = '';

    get computedButtonClass() {
        let classes = ['slds-button'];

        // Add variant classes
        switch (this.variant) {
            case 'brand':
                classes.push('slds-button_brand');
                break;
            case 'outline-brand':
                classes.push('slds-button_outline-brand');
                break;
            case 'destructive':
                classes.push('slds-button_destructive');
                break;
            case 'text':
                classes.push('slds-button_text');
                break;
            case 'inverse':
                classes.push('slds-button_inverse');
                break;
            case 'success':
                classes.push('slds-button_success');
                break;
            default:
                classes.push('slds-button_neutral');
        }

        // Add size classes
        if (this.size === 'small') {
            classes.push('slds-button_small');
        } else if (this.size === 'large') {
            classes.push('slds-button_large');
        }

        // Add stretch class
        if (this.stretch) {
            classes.push('slds-button_stretch');
        }

        // Add icon positioning
        if (this.iconName) {
            if (this.iconPosition === 'right') {
                classes.push('slds-button_icon-right');
            } else {
                classes.push('slds-button_icon-left');
            }
        }

        return classes.join(' ');
    }

    get computedIconClass() {
        let classes = ['slds-button__icon'];

        if (this.iconPosition === 'right') {
            classes.push('slds-button__icon_right');
        } else {
            classes.push('slds-button__icon_left');
        }

        return classes.join(' ');
    }

    handleClick(event) {
        if (this.disabled) {
            event.preventDefault();
            return;
        }

        // Dispatch click event with button details
        const clickEvent = new CustomEvent('click', {
            detail: {
                name: this.name,
                value: this.value
            },
            bubbles: true,
            composed: true
        });

        this.dispatchEvent(clickEvent);
    }

    @api
    click() {
        if (!this.disabled) {
            const button = this.template.querySelector('button');
            if (button) {
                button.click();
            }
        }
    }

    @api
    focus() {
        const button = this.template.querySelector('button');
        if (button) {
            button.focus();
        }
    }

    @api
    blur() {
        const button = this.template.querySelector('button');
        if (button) {
            button.blur();
        }
    }
}
