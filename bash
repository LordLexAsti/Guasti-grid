# si git n'est pas encore initialisé
git init

# optionnel mais recommandé : ignorer node_modules et dist
echo "node_modules/" >> .gitignore
echo "dist/" >> .gitignore

# premier commit
git add .
git commit -m "feat: initial commit (Vite + React + config Pages)"
