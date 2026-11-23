
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Pressable,
    TextInput,
    Alert,
    Keyboard,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';

const countryCodes = [
    { name: 'India', code: '+91', flag: '🇮🇳' },
    { name: 'United States', code: '+1', flag: '🇺🇸' },
    { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
    { name: 'Japan', code: '+81', flag: '🇯🇵' },
    { name: 'Australia', code: '+61', flag: '🇦🇺' },
];

export default function SignUpScreen() {

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [gender, setGender] = useState('Male');
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]);
    const [showDropDownCountry, setShowDropDownCountry] = useState(false);

    const [showDatePicker, setShowDatePicker] = useState(false);

    const fullNameRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
    const emailRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
    const phoneRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
    const passwordRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
    const confirmPasswordRef = useRef<React.ElementRef<typeof TextInput> | null>(null);

    const handleSignUp = () => {
        if (!fullName || !email || !phone || !password || !confirmPassword) {
            Alert.alert('Required', 'Please fill all the fields.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Password mismatch', 'Passwords do not match.');
            return;
        }

        if (!acceptedTerms) {
            Alert.alert('Terms Required', 'Please accept the Terms & Conditions.');
            return;
        }

        Alert.alert('Success', 'Your account has been created!');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >

                <View style={styles.header}>

                    <Pressable>
                        <Ionicons name="arrow-back" size={25} color="#102653" />
                    </Pressable>

                    <View style={styles.logoContainer}>
                        <Ionicons name="footsteps" size={28} color="#2563EB" />
                        <Text style={styles.logoText}>ShoeEase</Text>
                    </View>

                </View>

                <View style={styles.intro}>
                    <View style={styles.introText}>
                        <Text style={styles.heading}>Create Your Account</Text>

                        <Text style={styles.description}>
                            Join ShoeEase and step into a better shopping experience.
                        </Text>
                    </View>

                </View>


                <View style={styles.form}>

                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={23} color="#102653" />

                        <TextInput style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor="#777B98"
                            value={fullName}
                            onChangeText={setFullName}
                            ref={fullNameRef}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => emailRef.current?.focus()}
                        />
                    </View>


                    <View style={styles.inputContainer}>
                        <Ionicons name="mail-outline" size={23} color="#102653" />

                        <TextInput
                            style={styles.input}
                            placeholder="Email Address"
                            placeholderTextColor="#777B98"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                            returnKeyType='next'
                            ref={emailRef}
                            blurOnSubmit={false}
                            onSubmitEditing={() => emailRef.current?.focus()}
                        />
                    </View>


                    <View style={styles.phoneFieldWrapper}>

                        <View style={styles.inputContainer}>
                            <Pressable
                                style={styles.countrySelector}
                                onPress={() => setShowDropDownCountry(!showDropDownCountry)}
                            >
                                <Text style={styles.countryText}>
                                    {selectedCountry.flag} {selectedCountry.code}
                                </Text>

                                <Ionicons
                                    name="chevron-down"
                                    size={18}
                                    color="#102653"
                                />
                            </Pressable>

                            <TextInput
                                style={styles.input}
                                placeholder="Phone Number"
                                placeholderTextColor="#777B98"
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                                maxLength={10}
                                ref={phoneRef}
                                returnKeyType='next'
                                blurOnSubmit={false}
                                onSubmitEditing={() => phoneRef.current?.focus()}

                            />

                        </View>

                        {showDropDownCountry && (
                            <View style={styles.dropdownContainer}>
                                {countryCodes.map((item) => (
                                    <Pressable
                                        key={item.code}
                                        style={styles.dropdownItem}
                                        onPress={() => {
                                            setSelectedCountry(item);
                                            setShowDropDownCountry(false);
                                        }}
                                    >
                                        <Text style={styles.countryText}>
                                            {item.flag} {item.name}
                                        </Text>

                                        <Text style={styles.countryText}>
                                            {item.code}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}

                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={23} color="#102653" />

                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            placeholderTextColor="#777B98"
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                            ref={passwordRef}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                        />

                        <Pressable onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons
                                name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                size={23}
                                color="#777B98"
                            />
                        </Pressable>
                    </View>


                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={23} color="#102653" />

                        <TextInput
                            style={styles.input}
                            placeholder="Confirm Password"
                            placeholderTextColor="#777B98"
                            secureTextEntry={!showConfirmPassword}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            ref={confirmPasswordRef}
                            returnKeyType="done"
                            onSubmitEditing={() => Keyboard.dismiss()}
                        />

                        <Pressable
                            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            <Ionicons
                                name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                                size={23}
                                color="#777B98"
                            />
                        </Pressable>
                    </View>


                    <Text style={styles.sectionTitle}>Gender</Text>

                    <View style={styles.genderContainer}>
                        {['Male', 'Female', 'Other'].map((item) => (
                            <Pressable
                                key={item}
                                style={styles.genderOption}
                                onPress={() => setGender(item)}
                            >
                                <View style={styles.radioOuter}>
                                    {gender === item && <View style={styles.radioInner} />}
                                </View>

                                <Text style={styles.genderText}>{item}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <Pressable
                        style={styles.dateContainer}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Ionicons name="calendar-outline" size={24} color="#102653" />

                        <View style={styles.dateTextContainer}>
                            <Text style={styles.dateTitle}>Date of Birth</Text>
                            <Text style={styles.dateValue}>
                                {dateOfBirth || 'Select Date'}
                            </Text>
                        </View>

                        <Ionicons name="chevron-forward" size={22} color="#777B98" />
                    </Pressable>

                    {showDatePicker && (
                        <DateTimePicker
                            value={new Date()}
                            mode="date"
                            display="default"
                            maximumDate={new Date()}
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);

                                if (event.type === 'set' && selectedDate) {
                                    setDateOfBirth(selectedDate.toLocaleDateString('en-IN'));
                                }
                            }}
                        />
                    )}

                    <Pressable
                        style={styles.termsContainer}
                        onPress={() => setAcceptedTerms(!acceptedTerms)}
                    >
                        <View style={[
                            styles.checkbox,
                            acceptedTerms && styles.checkboxSelected,
                        ]}>
                            {acceptedTerms && (
                                <Ionicons name="checkmark" size={19} color="#FFFFFF" />
                            )}
                        </View>

                        <Text style={styles.termsText}>
                            I agree to the <Text style={styles.linkText}>Terms & Conditions</Text>
                        </Text>
                    </Pressable>


                    <Pressable style={styles.signUpButton} onPress={handleSignUp}>
                        <Text style={styles.signUpText}>Sign Up</Text>
                        <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
                    </Pressable>

                </View>

                <View style={styles.loginSection}>
                    <Text style={styles.loginText}>Already have an account?</Text>

                    <Pressable>
                        <Text style={styles.linkText}> Login</Text>
                    </Pressable>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    scrollContent: {
        padding: 20,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },


    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    logoText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#102653',
    },

    intro: {
        marginBottom: 15,
    },

    introText: {
        marginBottom: 15,
    },

    heading: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#102653',
    },

    description: {
        fontSize: 16,
        color: '#102653',
        lineHeight: 24,
        marginTop: 10,
    },

    form: {
        gap: 14,
    },

    inputContainer: {
        height: 60,
        borderWidth: 1.5,
        borderColor: '#E1E5F2',
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        gap: 15,
        backgroundColor: '#FFFFFF',
    },

    input: {
        flex: 1,
        fontSize: 16,
        color: '#102653',
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#102653',
        marginTop: 5,
    },

    phoneFieldWrapper: {
        width: '100%',
        position: 'relative',
        zIndex: 10,
    },

    dropdownContainer: {
        position: 'absolute',
        top: 65,
        left: 0,
        width: '80%',
        maxWidth: 260,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E1E5F2',
        borderRadius: 15,
        overflow: 'hidden',
        zIndex: 20,
        elevation: 8,
    },

    dropdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F8',
    },

    countrySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingRight: 10,
        borderRightWidth: 1,
        borderRightColor: '#E1E5F2',
    },

    countryText: {
        fontSize: 15,
        color: '#102653',
        fontWeight: '600',
    },

    genderContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },

    genderOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
    },

    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#2563EB',
        justifyContent: 'center',
        alignItems: 'center',
    },

    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#2563EB',
    },

    genderText: {
        fontSize: 16,
        color: '#102653',
    },

    dateContainer: {
        minHeight: 72,
        borderWidth: 1.5,
        borderColor: '#E1E5F2',
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        gap: 15,
    },

    dateTextContainer: {
        flex: 1,
        gap: 3,
    },

    dateTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#102653',
    },

    dateValue: {
        fontSize: 14,
        color: '#777B98',
    },

    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    checkbox: {
        width: 25,
        height: 25,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: '#2563EB',
        justifyContent: 'center',
        alignItems: 'center',
    },

    checkboxSelected: {
        backgroundColor: '#2563EB',
    },

    termsText: {
        fontSize: 15,
        color: '#102653',
    },

    linkText: {
        color: '#2563EB',
        fontWeight: '600',
    },

    signUpButton: {
        height: 60,
        backgroundColor: '#2563EB',
        borderRadius: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        marginTop: 5,
    },

    signUpText: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },

    socialSection: {
        marginTop: 25,
    },

    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    separatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E1E5F2',
    },

    separatorText: {
        fontSize: 15,
        color: '#102653',
    },

    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        marginTop: 18,
    },

    socialButton: {
        width: 75,
        height: 58,
        borderWidth: 1.5,
        borderColor: '#E1E5F2',
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },

    loginSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 25,
    },

    loginText: {
        fontSize: 15,
        color: '#102653',
    },

});
