const btnClear = document.querySelector('.btn-clear')
const amountInput = document.querySelector('.amount')
const rateInput = document.querySelector('.rate')
const termInput = document.querySelector('.term')
const form = document.querySelector('.form')
const allInputs = document.querySelectorAll('input[type="text"]')
const allInputsContent = document.querySelectorAll('.form__input-content')
const radioInputLabels = document.querySelectorAll('.form__radio')
const radioInputs = document.getElementsByName('type')
const textInputsGp = document.querySelectorAll('.form__input-box')
const radioBoxGp = document.querySelector('.form__radio-box')
const calcMonthlyNum = document.querySelector('.calc__monthly-num')
const calcTotalNum = document.querySelector('.calc__total-num')
const resultEmpty = document.querySelector('.result--empty')
const resultComplete = document.querySelector('.result--complete')
const inputInfo = document.querySelectorAll('.form__input-info')

const clearAllInputs = () => {
	allInputs.forEach(input => {
		input.value = ''
	})
	radioInputLabels.forEach(input => {
		if (input.classList.contains('checked')) {
			input.classList.remove('checked')
			radioInputs.forEach(value => {
				value.checked = false
			})
		}
	})

	textInputsGp.forEach(input => {
		if (input.classList.contains('error')) {
			input.classList.remove('error')
			input.querySelector('.form__error').textContent = ''
		}
	})

	if (radioBoxGp.classList.contains('error')) {
		radioBoxGp.classList.remove('error')
		radioBoxGp.querySelector('.form__error').textContent = ''
	}

	resultEmpty.style.display = 'block'
	resultComplete.style.display = 'none'
}

const showError = (input, msg) => {
	const grandParent = input.parentElement.parentElement
	const error = grandParent.querySelector('.form__error')

	grandParent.classList.add('error')
	error.textContent = msg
}

const clearError = input => {
	const grandParent = input.parentElement.parentElement
	const error = grandParent.querySelector('.form__error')

	grandParent.classList.remove('error')
	error.textContent = ''
}

const checkIfIsEmpty = inputs => {
	inputs.forEach(input => {
		if (input.value === '') {
			showError(input, 'This field is required')
		} else {
			clearError(input)
		}
	})
}

const checkIfMorgageTypeIsChecked = () => {
	const radios = [...radioInputs]
	const morgageTypeChecked = radios.map(radio => radio.checked).includes(true)

	if (!morgageTypeChecked) {
		showError(radios[0], 'This field is required')
	} else {
		clearError(radios[0])
	}
}

const formattedNum = num => {
	return num
		.toFixed(2)
		.toString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const calculate = () => {
	const morgageAmount = parseInt(amountInput.value.split(',').join(''))
	const morgageTerm = parseInt(termInput.value)
	const interestRate = parseFloat(rateInput.value) / 100
	const totalPayments = morgageTerm * 12
	let monthlyRepayment

	const morgageType = document.querySelector('.form__radio.checked').firstElementChild.value

	if (morgageType === 'repayment') {
		const monthlyInterestRate = interestRate / 12

		const stepOne = (1 + monthlyInterestRate) ** totalPayments
		const stepTwo = monthlyInterestRate * stepOne
		const stepThree = stepOne - 1
		const stepFour = stepTwo / stepThree
		monthlyRepayment = morgageAmount * stepFour
	}

	if (morgageType === 'interest') {
		monthlyRepayment = (morgageAmount * interestRate) / 12
	}
	const totalRepayment = monthlyRepayment * totalPayments

	calcMonthlyNum.textContent = `£${formattedNum(monthlyRepayment)}`
	calcTotalNum.textContent = `£${formattedNum(totalRepayment)}`
	resultEmpty.style.display = 'none'
	resultComplete.style.display = 'block'
}

const checkErrors = () => {
	let errors = 0

	textInputsGp.forEach(el => {
		if (el.classList.contains('error')) {
			errors++
		}
	})

	if (radioBoxGp.classList.contains('error')) {
		errors++
	}

	if (errors === 0) {
		calculate()
	}
}

const formatAmount = e => {
	let nStr = e.target.value + ''
	nStr = nStr.replace(/\,/g, '')
	const x = nStr.split('.')
	let x1 = x[0]
	let x2 = x.length > 1 ? '.' + x[1] : ''
	const rgx = /(\d+)(\d{3})/
	while (rgx.test(x1)) {
		x1 = x1.replace(rgx, '$1' + ',' + '$2')
	}
	e.target.value = x1 + x2
}

const onlyNumberValues = e => {
	const theEvent = e || window.event

	if (theEvent.key === 'Enter') {
		return
	}

	// Handle paste
	if (theEvent.type === 'paste') {
		key = event.clipboardData.getData('text/plain')
	} else {
		// Handle key press
		var key = theEvent.keyCode || theEvent.which
		key = String.fromCharCode(key)
	}
	const regex = /[0-9]|\./
	if (!regex.test(key)) {
		theEvent.returnValue = false
		if (theEvent.preventDefault) theEvent.preventDefault()
	}
}

const handleSubmit = e => {
	e.preventDefault()

	checkIfIsEmpty([amountInput, termInput, rateInput])
	checkIfMorgageTypeIsChecked()
	checkErrors()
}

// events
btnClear.addEventListener('click', clearAllInputs)
amountInput.addEventListener('keyup', formatAmount)
rateInput.addEventListener('input', e => {
	const inputValue = e.target.value

	if (inputValue == '100') {
		e.target.setSelectionRange(3, 3)
	} else if (inputValue.length >= 3 && inputValue.length <= 4 && !inputValue.includes('.')) {
		e.target.value = inputValue.slice(0, 2) + '.' + inputValue.slice(2, 4)
		e.target.setSelectionRange(4, 4)
	} else if (inputValue.length >= 4 && inputValue.length <= 5 && inputValue.charAt(1) === '.') {
		e.target.value = inputValue
	} else if (inputValue.charAt(0) === '.') {
		e.target.value = '0' + e.target.value
	} else if (inputValue.length >= 4 && inputValue.length <= 5) {
		let whole = inputValue.slice(0, 2)
		let fraction = inputValue.slice(3, 5)
		e.target.value = whole + '.' + fraction
	}
})
radioInputLabels.forEach(input =>
	input.addEventListener('click', () => {
		radioInputLabels.forEach(input => {
			input.classList.remove('checked')
		})
		input.classList.add('checked')

		checkIfMorgageTypeIsChecked()
	})
)
allInputs.forEach(input => input.addEventListener('keypress', onlyNumberValues))
allInputs.forEach(input => {
	input.addEventListener('focus', () => {
		const inputBox = input.closest('.form__input-box')

		if (!inputBox.classList.contains('error')) {
			input.parentElement.classList.add('active')
		}
	})
	input.addEventListener('blur', () => {
		input.parentElement.classList.remove('active')
	})
})
allInputs.forEach(input =>
	input.addEventListener('keyup', () => {
		const inputBox = input.closest('.form__input-box')

		if (inputBox.classList.contains('error') && input.value) {
			clearError(input)
		}
	})
)
form.addEventListener('submit', handleSubmit)
inputInfo.forEach(el =>
	el.addEventListener('click', e => {
		e.target.previousElementSibling.focus()
	})
)
