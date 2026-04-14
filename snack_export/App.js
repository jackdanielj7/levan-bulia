import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets, SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

var screenWidth = Dimensions.get('window').width;
var Tab = createBottomTabNavigator();
var Stack = createNativeStackNavigator();

var AuthContext = createContext(undefined);

function AuthProvider(props) {
  var _a = useState(null), user = _a[0], setUser = _a[1];
  var _b = useState(true), isLoading = _b[0], setIsLoading = _b[1];

  useEffect(function () { loadUser(); }, []);

  var loadUser = async function () {
    try {
      var stored = await AsyncStorage.getItem('meditation_user');
      if (stored) { setUser(JSON.parse(stored)); }
    } catch (e) { /* ignore */ }
    setIsLoading(false);
  };

  var login = async function (email, password) {
    var raw = await AsyncStorage.getItem('meditation_users');
    var users = raw ? JSON.parse(raw) : [];
    var found = users.find(function (u) { return u.email === email && u.password === password; });
    if (!found) { throw new Error('არასწორი ელ-ფოსტა ან პაროლი'); }
    var userData = { name: found.name, email: found.email, stats: found.stats };
    await AsyncStorage.setItem('meditation_user', JSON.stringify(userData));
    setUser(userData);
  };

  var register = async function (name, email, password) {
    var raw = await AsyncStorage.getItem('meditation_users');
    var users = raw ? JSON.parse(raw) : [];
    var exists = users.find(function (u) { return u.email === email; });
    if (exists) { throw new Error('ელ-ფოსტა უკვე რეგისტრირებულია'); }
    var newUser = {
      name: name, email: email, password: password,
      stats: { mindful_days: 0, mindful_minutes: 0, total_sessions: 0, total_courses: 0, current_streak: 0, longest_streak: 0 },
    };
    users.push(newUser);
    await AsyncStorage.setItem('meditation_users', JSON.stringify(users));
    var userData = { name: name, email: email, stats: newUser.stats };
    await AsyncStorage.setItem('meditation_user', JSON.stringify(userData));
    setUser(userData);
  };

  var logout = async function () {
    await AsyncStorage.removeItem('meditation_user');
    setUser(null);
  };

  return React.createElement(AuthContext.Provider, { value: { user: user, isLoading: isLoading, login: login, register: register, logout: logout } }, props.children);
}

function useAuth() {
  var ctx = useContext(AuthContext);
  if (!ctx) { throw new Error('useAuth must be used within AuthProvider'); }
  return ctx;
}

function LoginScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var auth = useAuth();
  var _a = useState(''), email = _a[0], setEmail = _a[1];
  var _b = useState(''), password = _b[0], setPassword = _b[1];
  var _c = useState(false), showPass = _c[0], setShowPass = _c[1];
  var _d = useState(false), loading = _d[0], setLoading = _d[1];

  var handleLogin = async function () {
    if (!email || !password) { Alert.alert('შეცდომა', 'გთხოვთ შეავსოთ ყველა ველი'); return; }
    setLoading(true);
    try { await auth.login(email, password); } catch (e) { Alert.alert('შეცდომა', e.message); }
    setLoading(false);
  };

  return (
    <View style={s.flex1}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex1}>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 60 }}>
            <View style={s.logoWrap}>
              <LinearGradient colors={['#1a5a7e', '#0d3a57']} style={s.logo}>
                <MaterialCommunityIcons name="meditation" size={48} color="#4fc3dc" />
              </LinearGradient>
              <Text style={s.appName}>სიმშვიდე</Text>
              <Text style={s.tagline}>მედიტაციის აპლიკაცია</Text>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="mail-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="ელ-ფოსტა" placeholderTextColor="#7a9bb8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="პაროლი" placeholderTextColor="#7a9bb8" value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={function () { setShowPass(!showPass); }}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7a9bb8" />
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity style={s.primaryBtn} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#0a1628" /> : <Text style={s.primaryBtnTxt}>შესვლა</Text>}
            </TouchableOpacity>
            <View style={s.linkRow}>
              <Text style={s.linkTxt}>არ გაქვთ ანგარიში? </Text>
              <TouchableOpacity onPress={function () { navigation.navigate('Register'); }}>
                <Text style={s.linkHighlight}>რეგისტრაცია</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

function RegisterScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var auth = useAuth();
  var _a = useState(''), name = _a[0], setName = _a[1];
  var _b = useState(''), email = _b[0], setEmail = _b[1];
  var _c = useState(''), password = _c[0], setPassword = _c[1];
  var _d = useState(''), confirm = _d[0], setConfirm = _d[1];
  var _e = useState(false), showPass = _e[0], setShowPass = _e[1];
  var _f = useState(false), loading = _f[0], setLoading = _f[1];

  var handleReg = async function () {
    if (!name || !email || !password || !confirm) { Alert.alert('შეცდომა', 'გთხოვთ შეავსოთ ყველა ველი'); return; }
    if (password !== confirm) { Alert.alert('შეცდომა', 'პაროლები არ ემთხვევა'); return; }
    if (password.length < 6) { Alert.alert('შეცდომა', 'პაროლი მინიმუმ 6 სიმბოლო'); return; }
    setLoading(true);
    try { await auth.register(name, email, password); } catch (e) { Alert.alert('შეცდომა', e.message); }
    setLoading(false);
  };

  return (
    <View style={s.flex1}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex1}>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 20 }}>
            <TouchableOpacity style={s.backBtn} onPress={function () { navigation.goBack(); }}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={s.logoWrap}>
              <LinearGradient colors={['#1a5a7e', '#0d3a57']} style={[s.logo, { width: 80, height: 80 }]}>
                <MaterialCommunityIcons name="meditation" size={40} color="#4fc3dc" />
              </LinearGradient>
              <Text style={s.appName}>რეგისტრაცია</Text>
              <Text style={s.tagline}>შექმენით თქვენი ანგარიში</Text>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="person-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="სახელი" placeholderTextColor="#7a9bb8" value={name} onChangeText={setName} />
              </View>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="mail-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="ელ-ფოსტა" placeholderTextColor="#7a9bb8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="პაროლი" placeholderTextColor="#7a9bb8" value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={function () { setShowPass(!showPass); }}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7a9bb8" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ marginBottom: 16 }}>
              <View style={s.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color="#7a9bb8" style={s.inputIcon} />
                <TextInput style={s.input} placeholder="გაიმეორეთ პაროლი" placeholderTextColor="#7a9bb8" value={confirm} onChangeText={setConfirm} secureTextEntry={!showPass} />
              </View>
            </View>
            <TouchableOpacity style={s.primaryBtn} onPress={handleReg} disabled={loading}>
              {loading ? <ActivityIndicator color="#0a1628" /> : <Text style={s.primaryBtnTxt}>რეგისტრაცია</Text>}
            </TouchableOpacity>
            <View style={s.linkRow}>
              <Text style={s.linkTxt}>უკვე გაქვთ ანგარიში? </Text>
              <TouchableOpacity onPress={function () { navigation.goBack(); }}>
                <Text style={s.linkHighlight}>შესვლა</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

function HomeScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var _a = useState(''), greeting = _a[0], setGreeting = _a[1];
  var _b = useState({ h: 12, m: 43, s: 54 }), countdown = _b[0], setCountdown = _b[1];

  useEffect(function () {
    var hr = new Date().getHours();
    setGreeting(hr < 12 ? 'დილა მშვიდობისა' : hr < 18 ? 'შუადღე მშვიდობისა' : 'საღამო მშვიდობისა');
  }, []);

  useEffect(function () {
    var t = setInterval(function () {
      setCountdown(function (p) {
        var h = p.h, m = p.m, sec = p.s;
        sec--;
        if (sec < 0) { sec = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) { h = 23; }
        return { h: h, m: m, s: sec };
      });
    }, 1000);
    return function () { clearInterval(t); };
  }, []);

  var courses = [
    { cat: 'შესავალი კურსი', title: 'დაიწყეთ მაინდფულნესით', prog: 1, total: 6, icon: 'meditation' },
    { cat: 'საფუძვლები', title: 'ჩაიძინეთ ძილის ამბავით', prog: 0, total: 5, icon: 'sleep' },
    { cat: 'საფუძვლები', title: 'გაზომეთ თქვენი სტრესის დონე', prog: 0, total: 4, icon: 'head-lightbulb' },
  ];

  return (
    <View style={s.screen}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20 }} showsVerticalScrollIndicator={false}>
          <Text style={s.greetTxt}>{greeting}, მომხმარებელი</Text>
          <Text style={s.heroTitle}>დავიწყოთ თქვენი მოგზაურობა</Text>
          <TouchableOpacity style={s.banner}>
            <Ionicons name="gift-outline" size={24} color="#fff" style={{ marginRight: 12 }} />
            <View style={s.flex1}>
              <Text style={s.bannerTitle}>სპეციალური შეთავაზება</Text>
              <Text style={s.bannerSub}>იწურება {String(countdown.h).padStart(2, '0')}:{String(countdown.m).padStart(2, '0')}:{String(countdown.s).padStart(2, '0')}-ში</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={s.breathBtn} onPress={function () { navigation.navigate('Breathing'); }} activeOpacity={0.8}>
            <View style={s.breathIcon}><MaterialCommunityIcons name="weather-windy" size={24} color="#4fc3dc" /></View>
            <View style={s.flex1}>
              <Text style={s.breathTitle}>სუნთქვის სავარჯიშო</Text>
              <Text style={s.breathSub}>2 წუთიანი რელაქსაცია</Text>
            </View>
            <Ionicons name="play-circle" size={32} color="#4fc3dc" />
          </TouchableOpacity>
          {courses.map(function (c, i) {
            return (
              <View key={i} style={s.courseRow}>
                <View style={s.timeline}>
                  {i > 0 && <View style={s.timelineLineTop} />}
                  <View style={[s.timelineDot, c.prog > 0 && s.timelineDotActive]}>
                    {c.prog > 0 && <Ionicons name="checkmark" size={12} color="#fff" />}
                  </View>
                  {i < courses.length - 1 && <View style={s.timelineLine} />}
                </View>
                <TouchableOpacity style={s.courseCard} onPress={function () { navigation.navigate('Course'); }} activeOpacity={0.8}>
                  <View style={s.flex1}>
                    <Text style={s.courseCat}>{c.cat}</Text>
                    <Text style={s.courseTitle}>{c.title}</Text>
                    <View style={{ flexDirection: 'row' }}>
                      {Array.from({ length: c.total }).map(function (_, j) {
                        return <View key={j} style={[s.dot, j < c.prog && s.dotActive, { marginRight: 6 }]} />;
                      })}
                    </View>
                  </View>
                  <LinearGradient colors={['#1a4a6e', '#0d2137']} style={s.courseImg}>
                    <MaterialCommunityIcons name={c.icon} size={40} color="#4fc3dc" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            );
          })}
          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function LibraryScreen() {
  var insets = useSafeAreaInsets();
  var items = [
    { title: 'დილის მედიტაცია', cat: 'მედიტაცია', dur: '10 წუთი', icon: 'meditation' },
    { title: 'ღამის რელაქსაცია', cat: 'ძილი', dur: '15 წუთი', icon: 'sleep' },
    { title: 'სტრესის შემსუბუქება', cat: 'სტრესი', dur: '5 წუთი', icon: 'head-lightbulb' },
    { title: 'ფოკუსირება', cat: 'კონცენტრაცია', dur: '8 წუთი', icon: 'target' },
  ];
  return (
    <View style={s.screen}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20 }} showsVerticalScrollIndicator={false}>
          <Text style={s.pageTitle}>ბიბლიოთეკა</Text>
          <Text style={s.pageSub}>თქვენი შენახული სესიები</Text>
          <View style={s.statsBox}>
            <View style={s.statItem}><Text style={s.statVal}>{items.length}</Text><Text style={s.statLbl}>შენახული</Text></View>
            <View style={s.statDivider} />
            <View style={s.statItem}><Text style={s.statVal}>38</Text><Text style={s.statLbl}>წუთი სულ</Text></View>
          </View>
          <Text style={s.sectionTitle}>შენახული სესიები</Text>
          {items.map(function (it, i) {
            return (
              <TouchableOpacity key={i} style={s.listItem} activeOpacity={0.8}>
                <LinearGradient colors={['#1a4a6e', '#0d2137']} style={s.listItemIcon}>
                  <MaterialCommunityIcons name={it.icon} size={28} color="#4fc3dc" />
                </LinearGradient>
                <View style={s.flex1}>
                  <Text style={s.listItemCat}>{it.cat}</Text>
                  <Text style={s.listItemTitle}>{it.title}</Text>
                  <View style={s.metaRow}><Ionicons name="time-outline" size={14} color="#a8c5db" /><Text style={s.metaTxt}>{it.dur}</Text></View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#4fc3dc" />
              </TouchableOpacity>
            );
          })}
          <View style={s.infoCard}>
            <Ionicons name="bookmark" size={32} color="#4fc3dc" />
            <Text style={s.infoTxt}>სესიის შენახვისთვის დააჭირეთ სანიშნეს ღილაკს</Text>
          </View>
          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function SleepScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var stories = [
    { title: 'ტყის ხმები', dur: '30 წუთი', icon: 'pine-tree', feat: true },
    { title: 'ზღვის ტალღები', dur: '45 წუთი', icon: 'waves' },
    { title: 'წვიმის ხმა', dur: '60 წუთი', icon: 'weather-rainy' },
    { title: 'ღამის ცა', dur: '25 წუთი', icon: 'weather-night' },
  ];
  var sounds = [
    { title: 'თეთრი ხმაური', dur: 'უწყვეტი', icon: 'sine-wave' },
    { title: 'ბუხრის ხმა', dur: 'უწყვეტი', icon: 'fireplace' },
    { title: 'ფრინველები', dur: 'უწყვეტი', icon: 'bird' },
  ];
  return (
    <View style={s.screen}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#0a1020']} style={s.flex1}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}><Ionicons name="moon" size={28} color="#4fc3dc" /><Text style={[s.pageTitle, { marginLeft: 10, marginBottom: 0 }]}>ძილი</Text></View>
          <Text style={[s.pageSub, { marginTop: 4 }]}>მოემზადეთ მყუდრო ღამისთვის</Text>
          <TouchableOpacity style={s.listItem} activeOpacity={0.8}>
            <View style={s.breathIcon}><Ionicons name="timer-outline" size={28} color="#4fc3dc" /></View>
            <View style={s.flex1}><Text style={s.breathTitle}>ძილის ტაიმერი</Text><Text style={s.breathSub}>გამორთეთ აუდიო ავტომატურად</Text></View>
            <Ionicons name="chevron-forward" size={20} color="#4fc3dc" />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginBottom: 24 }} onPress={function () { navigation.navigate('Breathing'); }} activeOpacity={0.8}>
            <LinearGradient colors={['rgba(79,195,220,0.2)', 'rgba(79,195,220,0.05)']} style={s.breathingGrad}>
              <MaterialCommunityIcons name="weather-windy" size={40} color="#4fc3dc" />
              <Text style={s.breathingCardTitle}>4-7-8 სუნთქვა</Text>
              <Text style={s.breathSub}>ძილის მოსამზადებელი სავარჯიშო</Text>
            </LinearGradient>
          </TouchableOpacity>
          <View style={s.sectionRow}><Text style={s.sectionTitle}>ძილის ამბები</Text><Text style={s.seeAll}>ყველა</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
            {stories.map(function (st, i) {
              return (
                <TouchableOpacity key={i} style={[s.storyCard, st.feat && { width: 170 }]} activeOpacity={0.8}>
                  <LinearGradient colors={st.feat ? ['#1a5a7a', '#0d3a57'] : ['#1a4a6e', '#0d2137']} style={s.storyGrad}>
                    <MaterialCommunityIcons name={st.icon} size={32} color="#4fc3dc" style={{ position: 'absolute', top: 16, left: 16 }} />
                    {st.feat && <View style={s.featBadge}><Text style={s.featTxt}>რჩეული</Text></View>}
                    <Text style={s.storyTitle}>{st.title}</Text>
                    <View style={s.metaRow}><Ionicons name="time-outline" size={14} color="#a8c5db" /><Text style={s.metaTxt}>{st.dur}</Text></View>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={s.sectionRow}><Text style={s.sectionTitle}>ძილის ხმები</Text><Text style={s.seeAll}>ყველა</Text></View>
          {sounds.map(function (snd, i) {
            return (
              <TouchableOpacity key={i} style={s.listItem} activeOpacity={0.8}>
                <LinearGradient colors={['#1a4a6e', '#0d2137']} style={s.listItemIcon}>
                  <MaterialCommunityIcons name={snd.icon} size={24} color="#4fc3dc" />
                </LinearGradient>
                <View style={s.flex1}><Text style={s.listItemTitle}>{snd.title}</Text><Text style={s.metaTxt}>{snd.dur}</Text></View>
                <Ionicons name="play-circle" size={36} color="#4fc3dc" />
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function DiscoverScreen() {
  var insets = useSafeAreaInsets();
  var _a = useState(''), search = _a[0], setSearch = _a[1];
  var links = [
    { title: 'ძილის ამბები', icon: 'weather-night', color: '#2a4a6e' },
    { title: 'სამუშაოსთვის', icon: 'briefcase', color: '#3a5a7e' },
    { title: 'ხმები', icon: 'music-note', color: '#4a6a8e' },
  ];
  var recs = [
    { title: 'სტრესის ტესტი', sub: '10 მარტივი კითხვა', icon: 'head-question' },
    { title: 'სუნთქვის რელაქსაცია', sub: '2 წუთი', icon: 'weather-windy' },
  ];
  var newItems = [
    { title: 'შინაგანი ჰარმონია', sub: 'ახალი კურსი', icon: 'yin-yang', isNew: true, isPremium: true },
    { title: 'სტრესის აღდგენა', sub: '7 დღიანი პროგრამა', icon: 'heart-pulse', isNew: true },
  ];
  var cats = [
    { name: 'მედიტაცია', icon: 'meditation' }, { name: 'ძილი', icon: 'sleep' },
    { name: 'სტრესი', icon: 'head-lightbulb' }, { name: 'კონცენტრაცია', icon: 'target' },
    { name: 'შფოთვა', icon: 'emoticon-sad' }, { name: 'თვითშეფასება', icon: 'account-heart' },
  ];
  function RecCard(p) {
    return (
      <TouchableOpacity style={s.recCard} activeOpacity={0.8}>
        <LinearGradient colors={['#1a4a6e', '#0d2137']} style={s.recGrad}>
          {p.isNew && <View style={s.newBadge}><Text style={s.newBadgeTxt}>ახალი</Text></View>}
          {p.isPremium && <View style={s.premBadge}><Ionicons name="lock-closed" size={14} color="#fff" /></View>}
          <MaterialCommunityIcons name={p.icon} size={40} color="#4fc3dc" style={{ marginBottom: 12 }} />
          <Text style={s.recTitle}>{p.title}</Text>
          <Text style={s.recSub}>{p.sub}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }
  return (
    <View style={s.screen}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20 }} showsVerticalScrollIndicator={false}>
          <Text style={s.pageTitle}>აღმოაჩინე</Text>
          <View style={s.searchWrap}>
            <Ionicons name="search" size={20} color="#a8c5db" style={{ marginRight: 10 }} />
            <TextInput style={[s.input, { height: 50 }]} placeholder="სათაური, ტრენერი ან თემა" placeholderTextColor="#7a9bb8" value={search} onChangeText={setSearch} />
            <TouchableOpacity style={{ padding: 8 }}><Feather name="sliders" size={18} color="#a8c5db" /></TouchableOpacity>
          </View>
          <Text style={s.sectionTitle}>სწრაფი ბმულები</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
            {links.map(function (l, i) {
              return (
                <TouchableOpacity key={i} style={s.quickLink} activeOpacity={0.8}>
                  <LinearGradient colors={[l.color, '#0d2137']} style={s.quickLinkGrad}>
                    <MaterialCommunityIcons name={l.icon} size={28} color="#fff" />
                    <Text style={s.quickLinkTxt}>{l.title}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={s.sectionRow}><Text style={s.sectionTitle}>ჩვენი რეკომენდაციები</Text><Text style={s.seeAll}>ყველა</Text></View>
          <View style={s.recRow}>{recs.map(function (r, i) { return <RecCard key={i} title={r.title} sub={r.sub} icon={r.icon} />; })}</View>
          <View style={s.sectionRow}><Text style={s.sectionTitle}>ახალი და გამორჩეული</Text><Text style={s.seeAll}>ყველა</Text></View>
          <View style={s.recRow}>{newItems.map(function (r, i) { return <RecCard key={i} title={r.title} sub={r.sub} icon={r.icon} isNew={r.isNew} isPremium={r.isPremium} />; })}</View>
          <Text style={s.sectionTitle}>კატეგორიები</Text>
          <View style={s.catGrid}>
            {cats.map(function (c, i) {
              return (
                <TouchableOpacity key={i} style={s.catItem} activeOpacity={0.8}>
                  <MaterialCommunityIcons name={c.icon} size={24} color="#4fc3dc" />
                  <Text style={s.catName}>{c.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function ProfileScreen() {
  var insets = useSafeAreaInsets();
  var auth = useAuth();
  var user = auth.user;
  var st = user && user.stats ? user.stats : {};
  var stats = [
    { val: String(st.mindful_days || 0), lbl: 'მაინდფულ დღეები', icon: 'calendar-check' },
    { val: String(st.mindful_minutes || 0), lbl: 'მაინდფულ წუთები', icon: 'meditation' },
    { val: String(st.total_sessions || 0), lbl: 'სულ სესიები', icon: 'headphones' },
    { val: String(st.total_courses || 0), lbl: 'სულ კურსები', icon: 'school' },
  ];
  var handleLogout = function () {
    Alert.alert('გასვლა', 'ნამდვილად გსურთ გასვლა?', [
      { text: 'გაუქმება', style: 'cancel' },
      { text: 'გასვლა', style: 'destructive', onPress: function () { auth.logout(); } },
    ]);
  };
  return (
    <View style={s.screen}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20 }} showsVerticalScrollIndicator={false}>
          <View style={s.profileHeader}>
            <LinearGradient colors={['#3a6a8e', '#1a4a6e']} style={s.avatar}>
              <Text style={s.avatarTxt}>{user && user.name ? user.name.charAt(0).toUpperCase() : 'მ'}</Text>
            </LinearGradient>
            <Text style={s.userName}>{user && user.name ? user.name : 'მომხმარებელი'}</Text>
            <Text style={s.userEmail}>{user && user.email ? user.email : ''}</Text>
          </View>
          <View style={s.statsCard}>
            <View style={s.statsRow}>{stats.slice(0, 2).map(function (x, i) { return <View key={i} style={s.statCardItem}><MaterialCommunityIcons name={x.icon} size={28} color="#4fc3dc" /><Text style={s.statVal}>{x.val}</Text><Text style={s.statLbl}>{x.lbl}</Text></View>; })}</View>
            <View style={s.statsRow}>{stats.slice(2).map(function (x, i) { return <View key={i} style={s.statCardItem}><MaterialCommunityIcons name={x.icon} size={28} color="#4fc3dc" /><Text style={s.statVal}>{x.val}</Text><Text style={s.statLbl}>{x.lbl}</Text></View>; })}</View>
          </View>
          <View style={s.streakCard}>
            <Text style={s.streakTitle}>ჩემი სერიები</Text>
            <View style={s.streakRow}>
              <View style={s.streakItem}><MaterialCommunityIcons name="fire" size={32} color="#4fc3dc" /><Text style={s.streakVal}>{st.current_streak || 0} დღე</Text><Text style={s.streakLbl}>მიმდინარე</Text></View>
              <View style={s.streakItem}><MaterialCommunityIcons name="trophy" size={32} color="#4fc3dc" /><Text style={s.streakVal}>{st.longest_streak || 0} დღე</Text><Text style={s.streakLbl}>საუკეთესო</Text></View>
            </View>
          </View>
          <View style={s.menuCard}>
            {[{l:'შეტყობინებები',i:'bell-outline'},{l:'პარამეტრები',i:'cog-outline'},{l:'დახმარება',i:'help-circle-outline'}].map(function (item, idx) {
              return (
                <TouchableOpacity key={idx} style={s.menuItem} activeOpacity={0.8}>
                  <MaterialCommunityIcons name={item.i} size={24} color="#4fc3dc" />
                  <Text style={s.menuLbl}>{item.l}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#7a9bb8" />
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={s.logoutItem} activeOpacity={0.8} onPress={handleLogout}>
              <MaterialCommunityIcons name="logout" size={24} color="#ff6b6b" />
              <Text style={s.logoutLbl}>გასვლა</Text>
              <Ionicons name="chevron-forward" size={20} color="#ff6b6b" />
            </TouchableOpacity>
          </View>
          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function BreathingScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var _a = useState(false), active = _a[0], setActive = _a[1];
  var _b = useState('idle'), phase = _b[0], setPhase = _b[1];
  var _c = useState(0), cycles = _c[0], setCycles = _c[1];
  var _d = useState(0), timer = _d[0], setTimer = _d[1];
  var scaleAnim = useRef(new Animated.Value(1)).current;
  var opacityAnim = useRef(new Animated.Value(0.6)).current;
  var timerRef = useRef(null);

  var txt = { idle: 'დაიწყეთ', breatheIn: 'ჩაისუნთქეთ', hold: 'შეაჩერეთ', breatheOut: 'ამოისუნთქეთ' };

  var startTimer = function (secs) {
    if (timerRef.current) { clearInterval(timerRef.current); }
    setTimer(secs);
    timerRef.current = setInterval(function () {
      setTimer(function (prev) {
        if (prev <= 1) { if (timerRef.current) { clearInterval(timerRef.current); } return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  var stopTimer = function () {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setTimer(0);
  };

  var runCycle = function () {
    setPhase('breatheIn');
    startTimer(4);
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 1.8, duration: 4000, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 4000, useNativeDriver: true }),
    ]).start(function () {
      setPhase('hold');
      startTimer(7);
      setTimeout(function () {
        setPhase('breatheOut');
        startTimer(8);
        Animated.parallel([
          Animated.timing(scaleAnim, { toValue: 1, duration: 8000, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 0.6, duration: 8000, useNativeDriver: true }),
        ]).start(function () { setCycles(function (p) { return p + 1; }); });
      }, 7000);
    });
  };

  useEffect(function () { if (active && phase === 'idle') { runCycle(); } }, [active]);
  useEffect(function () { if (active && cycles > 0) { var t = setTimeout(runCycle, 500); return function () { clearTimeout(t); }; } }, [cycles]);

  var stop = function () { setActive(false); setPhase('idle'); stopTimer(); scaleAnim.setValue(1); opacityAnim.setValue(0.6); };

  return (
    <View style={s.flex1}>
      <LinearGradient colors={['#0099cc', '#006699', '#004466']} style={s.flex1}>
        <View style={[s.breathHeader, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={function () { navigation.goBack(); }} style={s.backBtn}><Ionicons name="close" size={28} color="#fff" /></TouchableOpacity>
          <Text style={s.breathHeaderTitle}>სუნთქვის სავარჯიშო</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={s.circleWrap}>
          <TouchableOpacity onPress={active ? stop : function () { setActive(true); setCycles(0); }} activeOpacity={0.9}>
            <Animated.View style={[s.outerCircle, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
              <View style={s.midCircle}><View style={s.innerCircle} /></View>
            </Animated.View>
          </TouchableOpacity>
        </View>
        <View style={s.instrWrap}>
          <Text style={s.phaseTxt}>{txt[phase]}</Text>
          <Text style={s.phaseSubTxt}>{phase === 'idle' ? 'დააჭირეთ წრეს' : timer + ' წამი'}</Text>
        </View>
        {cycles > 0 && <Text style={s.cyclesTxt}>{cycles} ციკლი დასრულებული</Text>}
        <View style={[s.controlsWrap, { paddingBottom: insets.bottom + 20 }]}>
          {active ? (
            <TouchableOpacity style={s.stopBtn} onPress={stop}><Ionicons name="stop" size={24} color="#fff" /><Text style={s.stopBtnTxt}>გაჩერება</Text></TouchableOpacity>
          ) : (
            <TouchableOpacity style={s.startBtn} onPress={function () { setActive(true); setCycles(0); }}><Ionicons name="play" size={24} color="#004466" /><Text style={s.startBtnTxt}>დაწყება</Text></TouchableOpacity>
          )}
        </View>
        <View style={s.infoWrap}>
          <Text style={s.infoTitle}>4-7-8 ტექნიკა</Text>
          <Text style={s.infoDesc}>ჩაისუნთქეთ 4 წამი, შეაჩერეთ 7 წამი, ამოისუნთქეთ 8 წამი</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

function CourseScreen(props) {
  var navigation = props.navigation;
  var insets = useSafeAreaInsets();
  var _a = useState(false), saved = _a[0], setSaved = _a[1];
  var lessons = [
    { title: 'რა არის მაინდფულნესი?', dur: '5 წუთი', done: true },
    { title: 'პირველი მედიტაცია', dur: '10 წუთი', done: false },
    { title: 'სუნთქვის საფუძვლები', dur: '8 წუთი', done: false },
    { title: 'ყოველდღიური პრაქტიკა', dur: '7 წუთი', done: false },
    { title: 'აზრების დაკვირვება', dur: '12 წუთი', done: false },
    { title: 'კურსის დასრულება', dur: '5 წუთი', done: false },
  ];
  var doneCount = lessons.filter(function (l) { return l.done; }).length;
  return (
    <View style={s.flex1}>
      <LinearGradient colors={['#0a1628', '#0d2137', '#1a3a5c']} style={s.flex1}>
        <View style={[s.courseHdr, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={function () { navigation.goBack(); }} style={s.backBtn}><Ionicons name="arrow-back" size={24} color="#fff" /></TouchableOpacity>
          <TouchableOpacity onPress={function () { setSaved(!saved); }} style={s.backBtn}><Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={24} color="#4fc3dc" /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <LinearGradient colors={['#1a5a7e', '#0d3a57']} style={s.courseIconBig}>
              <MaterialCommunityIcons name="meditation" size={48} color="#4fc3dc" />
            </LinearGradient>
            <Text style={s.courseCatBig}>შესავალი კურსი</Text>
            <Text style={s.courseTitleBig}>დაიწყეთ მაინდფულნესით</Text>
            <Text style={s.courseDesc}>ისწავლეთ მედიტაციის საფუძვლები</Text>
          </View>
          <View style={s.progSection}>
            <View style={s.progHead}><Text style={s.progTitle}>პროგრესი</Text><Text style={s.progVal}>{doneCount}/{lessons.length}</Text></View>
            <View style={s.progBar}><View style={[s.progFill, { width: (doneCount / lessons.length * 100) + '%' }]} /></View>
          </View>
          <Text style={s.sectionTitle}>გაკვეთილები</Text>
          {lessons.map(function (l, i) {
            var locked = i > doneCount;
            return (
              <TouchableOpacity key={i} style={[s.lessonCard, locked && s.lessonLocked]} activeOpacity={locked ? 1 : 0.8} onPress={!locked ? function () { navigation.navigate('Breathing'); } : undefined}>
                <View style={[s.lessonNum, l.done && s.lessonNumDone]}>
                  {l.done ? <Ionicons name="checkmark" size={16} color="#fff" /> : locked ? <Ionicons name="lock-closed" size={14} color="#7a9bb8" /> : <Text style={s.lessonNumTxt}>{i + 1}</Text>}
                </View>
                <View style={s.flex1}>
                  <Text style={[s.lessonTitle, locked && { color: '#7a9bb8' }]}>{l.title}</Text>
                  <View style={s.metaRow}><Ionicons name="time-outline" size={14} color={locked ? '#5a7a98' : '#a8c5db'} /><Text style={[s.metaTxt, locked && { color: '#5a7a98' }]}>{l.dur}</Text></View>
                </View>
                {!locked && <Ionicons name="play-circle" size={32} color="#4fc3dc" />}
              </TouchableOpacity>
            );
          })}
          <View style={{ height: insets.bottom + 30 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarStyle: { backgroundColor: '#0d2137', borderTopWidth: 0, height: 85, paddingBottom: 20, paddingTop: 10 },
      tabBarActiveTintColor: '#4fc3dc',
      tabBarInactiveTintColor: '#7a9bb8',
      tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
    }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'მედიტაცია', tabBarIcon: function (p) { return <MaterialCommunityIcons name="meditation" size={p.size} color={p.color} />; } }} />
      <Tab.Screen name="Library" component={LibraryScreen} options={{ title: 'ბიბლიოთეკა', tabBarIcon: function (p) { return <Ionicons name="bookmark-outline" size={p.size} color={p.color} />; } }} />
      <Tab.Screen name="Sleep" component={SleepScreen} options={{ title: 'ძილი', tabBarIcon: function (p) { return <Ionicons name="moon-outline" size={p.size} color={p.color} />; } }} />
      <Tab.Screen name="Discover" component={DiscoverScreen} options={{ title: 'აღმოაჩინე', tabBarIcon: function (p) { return <Ionicons name="search" size={p.size} color={p.color} />; } }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'პროფილი', tabBarIcon: function (p) { return <Feather name="user" size={p.size} color={p.color} />; } }} />
    </Tab.Navigator>
  );
}

function AppContent() {
  var auth = useAuth();
  if (auth.isLoading) {
    return <View style={[s.flex1, { backgroundColor: '#0a1628', alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator size="large" color="#4fc3dc" /></View>;
  }
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {auth.user ? (
          <>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name="Breathing" component={BreathingScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Course" component={CourseScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

var s = StyleSheet.create({
  flex1: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#0a1628' },
  logoWrap: { alignItems: 'center', marginBottom: 48 },
  logo: { width: 100, height: 100, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  appName: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  tagline: { fontSize: 16, color: '#a8c5db' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,58,92,0.8)', borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 52, color: '#fff', fontSize: 16 },
  primaryBtn: { backgroundColor: '#4fc3dc', borderRadius: 12, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  primaryBtnTxt: { fontSize: 18, fontWeight: '600', color: '#0a1628' },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  linkTxt: { fontSize: 15, color: '#a8c5db' },
  linkHighlight: { fontSize: 15, color: '#4fc3dc', fontWeight: '600' },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  greetTxt: { fontSize: 18, color: '#a8c5db', fontStyle: 'italic', marginBottom: 4 },
  heroTitle: { fontSize: 28, fontWeight: 'bold', color: '#4fc3dc', marginBottom: 24 },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(79,195,220,0.15)', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(79,195,220,0.3)' },
  bannerTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  bannerSub: { fontSize: 13, color: '#a8c5db', marginTop: 2 },
  breathBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  breathIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(79,195,220,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  breathTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  breathSub: { fontSize: 13, color: '#a8c5db', marginTop: 2 },
  courseRow: { flexDirection: 'row', marginBottom: 12 },
  timeline: { width: 24, alignItems: 'center', marginRight: 12 },
  timelineLineTop: { width: 2, height: 12, backgroundColor: 'rgba(79,195,220,0.3)' },
  timelineDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(79,195,220,0.5)', alignItems: 'center', justifyContent: 'center' },
  timelineDotActive: { backgroundColor: '#4fc3dc', borderColor: '#4fc3dc' },
  timelineLine: { width: 2, flex: 1, backgroundColor: 'rgba(79,195,220,0.3)', marginTop: 4 },
  courseCard: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  courseCat: { fontSize: 11, color: '#4fc3dc', textTransform: 'uppercase', fontWeight: '600', letterSpacing: 1, marginBottom: 4 },
  courseTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 12 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(79,195,220,0.4)' },
  dotActive: { backgroundColor: '#4fc3dc', borderColor: '#4fc3dc' },
  courseImg: { width: 80, height: 80, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  pageTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  pageSub: { fontSize: 16, color: '#a8c5db', marginBottom: 24 },
  statsBox: { flexDirection: 'row', backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 28, fontWeight: 'bold', color: '#4fc3dc' },
  statLbl: { fontSize: 14, color: '#a8c5db', marginTop: 4, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: 'rgba(79,195,220,0.3)', marginHorizontal: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 16 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  seeAll: { fontSize: 14, color: '#4fc3dc', fontWeight: '600' },
  listItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  listItemIcon: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  listItemCat: { fontSize: 11, color: '#4fc3dc', textTransform: 'uppercase', fontWeight: '600' },
  listItemTitle: { fontSize: 15, fontWeight: '600', color: '#fff', marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  metaTxt: { fontSize: 12, color: '#a8c5db', marginLeft: 4 },
  infoCard: { backgroundColor: 'rgba(79,195,220,0.1)', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)', marginTop: 16 },
  infoTxt: { fontSize: 14, color: '#a8c5db', textAlign: 'center', marginTop: 12 },
  storyCard: { width: 150, marginRight: 12, borderRadius: 16, overflow: 'hidden' },
  storyGrad: { padding: 16, height: 160, justifyContent: 'flex-end' },
  storyTitle: { fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 4 },
  featBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: '#4fc3dc', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  featTxt: { fontSize: 10, fontWeight: '700', color: '#0a1628' },
  breathingGrad: { borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(79,195,220,0.3)' },
  breathingCardTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginTop: 12 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,58,92,0.8)', borderRadius: 16, paddingHorizontal: 16, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  quickLink: { width: 130, height: 100, marginRight: 12, borderRadius: 16, overflow: 'hidden' },
  quickLinkGrad: { flex: 1, padding: 16, justifyContent: 'space-between' },
  quickLinkTxt: { fontSize: 14, fontWeight: '600', color: '#fff' },
  recRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  recCard: { width: (screenWidth - 52) / 2, borderRadius: 16, overflow: 'hidden' },
  recGrad: { padding: 16, height: 150, justifyContent: 'flex-end' },
  recTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  recSub: { fontSize: 12, color: '#a8c5db', marginTop: 2 },
  newBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: '#4fc3dc', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  newBadgeTxt: { fontSize: 10, fontWeight: '700', color: '#0a1628' },
  premBadge: { position: 'absolute', top: 12, right: 12, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  catItem: { width: (screenWidth - 52) / 3, backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  catName: { fontSize: 12, color: '#fff', marginTop: 8, fontWeight: '500', textAlign: 'center' },
  profileHeader: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(79,195,220,0.5)', marginBottom: 16 },
  avatarTxt: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  userEmail: { fontSize: 14, color: '#a8c5db', marginBottom: 12 },
  statsCard: { backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  statCardItem: { alignItems: 'center', flex: 1 },
  streakCard: { backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  streakTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 16 },
  streakRow: { flexDirection: 'row', justifyContent: 'space-around' },
  streakItem: { alignItems: 'center' },
  streakVal: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 8 },
  streakLbl: { fontSize: 13, color: '#a8c5db', marginTop: 4 },
  menuCard: { backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(79,195,220,0.1)' },
  menuLbl: { flex: 1, fontSize: 16, color: '#fff', marginLeft: 12 },
  logoutItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,107,107,0.2)' },
  logoutLbl: { flex: 1, fontSize: 16, color: '#ff6b6b', marginLeft: 12 },
  breathHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 10 },
  breathHeaderTitle: { fontSize: 18, fontWeight: '600', color: '#fff' },
  circleWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  outerCircle: { width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  midCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  innerCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(200,230,255,0.6)' },
  instrWrap: { alignItems: 'center', paddingHorizontal: 40, marginBottom: 20 },
  phaseTxt: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  phaseSubTxt: { fontSize: 18, color: 'rgba(255,255,255,0.8)' },
  cyclesTxt: { fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 20 },
  controlsWrap: { alignItems: 'center', paddingHorizontal: 40 },
  startBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderRadius: 30, paddingVertical: 16, paddingHorizontal: 40 },
  startBtnTxt: { fontSize: 18, fontWeight: '600', color: '#004466', marginLeft: 10 },
  stopBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 30, paddingVertical: 16, paddingHorizontal: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  stopBtnTxt: { fontSize: 18, fontWeight: '600', color: '#fff', marginLeft: 10 },
  infoWrap: { alignItems: 'center', paddingHorizontal: 40, paddingBottom: 30 },
  infoTitle: { fontSize: 16, fontWeight: '600', color: '#fff', marginBottom: 4 },
  infoDesc: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  courseHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 },
  courseIconBig: { width: 100, height: 100, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  courseCatBig: { fontSize: 12, color: '#4fc3dc', textTransform: 'uppercase', fontWeight: '600', letterSpacing: 1, marginBottom: 8 },
  courseTitleBig: { fontSize: 26, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 12 },
  courseDesc: { fontSize: 15, color: '#a8c5db', textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },
  progSection: { backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  progHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  progVal: { fontSize: 14, color: '#4fc3dc', fontWeight: '600' },
  progBar: { height: 8, backgroundColor: 'rgba(79,195,220,0.2)', borderRadius: 4, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: '#4fc3dc', borderRadius: 4 },
  lessonCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,58,92,0.6)', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(79,195,220,0.2)' },
  lessonLocked: { backgroundColor: 'rgba(26,58,92,0.3)', borderColor: 'rgba(79,195,220,0.1)' },
  lessonNum: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(79,195,220,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  lessonNumDone: { backgroundColor: '#4fc3dc' },
  lessonNumTxt: { fontSize: 14, fontWeight: '600', color: '#4fc3dc' },
  lessonTitle: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 4 },
});
