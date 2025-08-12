/* eslint-disable @lwc/lwc/valid-api */
/* eslint-disable @lwc/lwc/no-api-reassignments */
import { LightningElement, api, track } from 'lwc';

export default class LightningInput extends LightningElement {
    @api label = '';
    @api placeholder = '';
    @api type = 'text'; // text, email, tel, url, password, search, number, date, datetime, time, color, file, checkbox, radio, etc.
    @api name = '';
    @api value = '';
    @api variant = 'standard'; // standard, label-hidden, label-inline, label-stacked
    @api disabled = false;
    @api readonly = false;
    @api required = false;
    @api helpText = '';
    @api messageWhenBadInput = '';
    @api messageWhenPatternMismatch = '';
    @api messageWhenRangeOverflow = '';
    @api messageWhenRangeUnderflow = '';
    @api messageWhenStepMismatch = '';
    @api messageWhenTooLong = '';
    @api messageWhenTooShort = '';
    @api messageWhenTypeMismatch = '';
    @api messageWhenValueMissing = '';
    @api min = '';
    @api max = '';
    @api step = '';
    @api minLength = '';
    @api maxLength = '';
    @api pattern = '';
    @api autocomplete = '';
    @api accept = ''; // for file inputs
    @api multiple = false; // for file inputs
    @api checked = false; // for checkbox/radio
    @api rows = 4; // for textarea
    @api cols = 20; // for textarea

    @track _errorMessage = '';
    @track _validity = {};

    uniqueId = `input-${Math.random().toString(36).substr(2, 9)}`;

    get isTextInput() {
        const textTypes = [
            'text',
            'email',
            'tel',
            'url',
            'password',
            'search',
            'number',
            'date',
            'datetime-local',
            'time',
            'color',
            'file'
        ];
        return textTypes.includes(this.type);
    }

    get isTextarea() {
        return this.type === 'textarea';
    }

    get isCheckbox() {
        return this.type === 'checkbox';
    }

    get computedContainerClass() {
        let classes = ['slds-form-element'];

        if (this.hasError) {
            classes.push('slds-has-error');
        }

        if (this.variant === 'label-hidden') {
            classes.push('slds-form-element_label-hidden');
        } else if (this.variant === 'label-inline') {
            classes.push('slds-form-element_horizontal');
        } else if (this.variant === 'label-stacked') {
            classes.push('slds-form-element_stacked');
        }

        return classes.join(' ');
    }

    get computedInputContainerClass() {
        let classes = ['slds-input-has-icon'];

        // Add icon classes if needed
        classes.push('slds-input-has-icon_right');

        return classes.join(' ');
    }

    get computedInputClass() {
        let classes = ['slds-input'];

        if (this.hasError) {
            classes.push('slds-has-error');
        }

        return classes.join(' ');
    }

    get computedTextareaClass() {
        let classes = ['slds-textarea'];

        if (this.hasError) {
            classes.push('slds-has-error');
        }

        return classes.join(' ');
    }

    get hasError() {
        return this._errorMessage && this._errorMessage.length > 0;
    }

    get errorMessage() {
        return this._errorMessage;
    }

    handleChange(event) {
        const value =
            this.type === 'checkbox'
                ? event.target.checked
                : event.target.value;
        //eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.value = value;
        if (this.type === 'checkbox') {
            //eslint-disable-next-line @lwc/lwc/no-api-reassignments
            this.checked = value;
        }

        // Validate the input
        this.validateInput(event.target);

        // Dispatch change event
        const changeEvent = new CustomEvent('change', {
            detail: {
                value: value,
                name: this.name
            },
            bubbles: true,
            composed: true
        });

        this.dispatchEvent(changeEvent);
    }

    handleInput(event) {
        const value = event.target.value;
        // eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.value = value;

        // Dispatch input event for real-time updates
        const inputEvent = new CustomEvent('input', {
            detail: {
                value: value,
                name: this.name
            },
            bubbles: true,
            composed: true
        });

        this.dispatchEvent(inputEvent);
    }

    handleBlur(event) {
        this.validateInput(event.target);

        const blurEvent = new CustomEvent('blur', {
            detail: {
                value: this.value,
                name: this.name
            },
            bubbles: true,
            composed: true
        });

        this.dispatchEvent(blurEvent);
    }

    handleFocus() {
        const focusEvent = new CustomEvent('focus', {
            detail: {
                value: this.value,
                name: this.name
            },
            bubbles: true,
            composed: true
        });

        this.dispatchEvent(focusEvent);
    }

    validateInput(inputElement) {
        this._validity = {
            valid: inputElement.validity.valid,
            badInput: inputElement.validity.badInput,
            patternMismatch: inputElement.validity.patternMismatch,
            rangeOverflow: inputElement.validity.rangeOverflow,
            rangeUnderflow: inputElement.validity.rangeUnderflow,
            stepMismatch: inputElement.validity.stepMismatch,
            tooLong: inputElement.validity.tooLong,
            tooShort: inputElement.validity.tooShort,
            typeMismatch: inputElement.validity.typeMismatch,
            valueMissing: inputElement.validity.valueMissing
        };

        // Set error message based on validation state
        if (!this._validity.valid) {
            if (this._validity.valueMissing) {
                this._errorMessage =
                    this.messageWhenValueMissing || 'Complete this field.';
            } else if (this._validity.typeMismatch) {
                this._errorMessage =
                    this.messageWhenTypeMismatch || 'Enter a valid value.';
            } else if (this._validity.patternMismatch) {
                this._errorMessage =
                    this.messageWhenPatternMismatch ||
                    'Your entry does not match the allowed pattern.';
            } else if (this._validity.rangeOverflow) {
                this._errorMessage =
                    this.messageWhenRangeOverflow ||
                    `Value must be ${this.max} or less.`;
            } else if (this._validity.rangeUnderflow) {
                this._errorMessage =
                    this.messageWhenRangeUnderflow ||
                    `Value must be ${this.min} or greater.`;
            } else if (this._validity.stepMismatch) {
                this._errorMessage =
                    this.messageWhenStepMismatch || 'Enter a valid value.';
            } else if (this._validity.tooLong) {
                this._errorMessage =
                    this.messageWhenTooLong ||
                    `Enter no more than ${this.maxLength} characters.`;
            } else if (this._validity.tooShort) {
                this._errorMessage =
                    this.messageWhenTooShort ||
                    `Enter at least ${this.minLength} characters.`;
            } else if (this._validity.badInput) {
                this._errorMessage =
                    this.messageWhenBadInput || 'Enter a valid value.';
            } else {
                this._errorMessage = 'Enter a valid value.';
            }
        } else {
            this._errorMessage = '';
        }
    }

    @api
    get validity() {
        return this._validity;
    }

    @api
    checkValidity() {
        const inputElement = this.template.querySelector('input, textarea');
        if (inputElement) {
            this.validateInput(inputElement);
            return this._validity.valid;
        }
        return true;
    }

    @api
    reportValidity() {
        const isValid = this.checkValidity();
        return isValid;
    }

    @api
    setCustomValidity(message) {
        this._errorMessage = message;
        this._validity.valid = !message;
    }

    @api
    showHelpMessageIfInvalid() {
        this.checkValidity();
    }

    @api
    focus() {
        const inputElement = this.template.querySelector('input, textarea');
        if (inputElement) {
            inputElement.focus();
        }
    }

    @api
    blur() {
        const inputElement = this.template.querySelector('input, textarea');
        if (inputElement) {
            inputElement.blur();
        }
    }
}
