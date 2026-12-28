// The Firebase project that keeps the players' accounts and saves (GAME_DESIGN.md §16). Both values are public by
// design: firestore.rules decides who can read what. While they are empty, the game has no accounts at all.
const FIREBASE = {
  apiKey: 'AIzaSyAnCwk8Ck9AhNA8l2LmngnkhQdXeekE84s',
  projectId: 'pokemon-7bad6',
  hosts: { auth: 'https://identitytoolkit.googleapis.com/v1/', token: 'https://securetoken.googleapis.com/v1/token', data: 'https://firestore.googleapis.com/v1/' },
};
