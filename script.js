// 🔑 Configuration Firebase
const firebaseConfig = {
  apiKey: "aMcocW093mQj3vBSzdULYPXb6WcuzaH6ZvhCrMkK",
  databaseURL: "https://parfum-pfe-default-rtdb.firebaseio.com/"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Mise à jour de l'heure
function updateLastUpdate() {
  const now = new Date();
  document.getElementById('last-update').textContent = 
    now.toLocaleTimeString('fr-FR') + ' • ' + now.toLocaleDateString('fr-FR');
}
setInterval(updateLastUpdate, 1000);

// Valeurs locales pour calcul
let coins = { c05: 0, c1: 0, c2: 0 };

// Mise à jour des niveaux (p1, p2, p3)
['1', '2', '3'].forEach(id => {
  db.ref(`levels/p${id}`).on('value', snap => {
    const level = snap.val() || 50;
    document.getElementById(`val${id}`).textContent = level + '%';
    document.getElementById(`fill${id}`).style.width = level + '%';

    const fill = document.getElementById(`fill${id}`);
    const alert = document.getElementById(`alert${id}`);

    if (level < 20) {
      fill.className = 'gauge-fill low';
      alert.textContent = '⚠️ Niveau critique !';
      alert.className = 'alert low';
    } else if (level < 50) {
      fill.className = 'gauge-fill medium';
      alert.textContent = '';
      alert.className = 'alert';
    } else {
      fill.className = 'gauge-fill high';
      alert.textContent = '';
      alert.className = 'alert';
    }
  });
});

// Mise à jour des pièces + calcul total
db.ref('coins/c05').on('value', snap => {
  coins.c05 = snap.val() || 0;
  document.getElementById('c-05').textContent = coins.c05;
  updateTotal();
});

db.ref('coins/c1').on('value', snap => {
  coins.c1 = snap.val() || 0;
  document.getElementById('c-1').textContent = coins.c1;
  updateTotal();
});

db.ref('coins/c2').on('value', snap => {
  coins.c2 = snap.val() || 0;
  document.getElementById('c-2').textContent = coins.c2;
  updateTotal();
});

// Calcul automatique de la recette
function updateTotal() {
  const total = (coins.c05 * 0.5) + (coins.c1 * 1) + (coins.c2 * 2);
  document.getElementById('total').textContent = total.toFixed(2) + ' DT';
}

// Gestion du popup inline
const resetBtn = document.getElementById('reset-btn');
const confirmBox = document.getElementById('reset-confirm');
const btnCancel = document.getElementById('btn-cancel');
const btnConfirm = document.getElementById('btn-confirm');

resetBtn.addEventListener('click', () => {
  confirmBox.style.display = 'block';
});

btnCancel.addEventListener('click', () => {
  confirmBox.style.display = 'none';
});

btnConfirm.addEventListener('click', () => {
  // Réinitialiser Firebase
  db.ref('coins/c05').set(0);
  db.ref('coins/c1').set(0);
  db.ref('coins/c2').set(0);
  
  // Message de succès
  const success = document.createElement('div');
  success.innerHTML = '<div style="position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#4CAF50;color:white;padding:12px 24px;border-radius:6px;z-index:1001;">Caisse réinitialisée !</div>';
  document.body.appendChild(success);
  setTimeout(() => success.remove(), 3000);

  confirmBox.style.display = 'none';
});