angular.module('recipeApp', [])
  .controller('RecipeCtrl', ['$scope', function($scope) {
    const STORAGE_KEY = 'recipes_v1';

    $scope.recipes = [];
    $scope.form = {};
    $scope.isEditing = false;
    $scope.editIndex = -1;
    $scope.viewing = null;

    function loadRecipes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        $scope.recipes = raw ? JSON.parse(raw) : [];
      } catch (e) {
        console.error('Failed to load recipes', e);
        $scope.recipes = [];
      }
    }

    function saveRecipes() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify($scope.recipes));
    }

    $scope.addRecipe = function() {
      const newR = {
        title: ($scope.form.title || '').trim(),
        ingredients: ($scope.form.ingredients || '').trim(),
        instructions: ($scope.form.instructions || '').trim(),
        image: $scope.form.image || null,
        createdAt: new Date().toISOString()
      };

      $scope.recipes.push(newR);
      saveRecipes();
      $scope.resetForm();
    };

    $scope.startEdit = function(index) {
      $scope.isEditing = true;
      $scope.editIndex = index;
      const r = $scope.recipes[index];
      $scope.form = { title: r.title, ingredients: r.ingredients, instructions: r.instructions, image: r.image };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    $scope.updateRecipe = function() {
      if ($scope.editIndex < 0) return;
      const r = $scope.recipes[$scope.editIndex];
      r.title = ($scope.form.title || '').trim();
      r.ingredients = ($scope.form.ingredients || '').trim();
      r.instructions = ($scope.form.instructions || '').trim();
      r.image = $scope.form.image || null;
      r.updatedAt = new Date().toISOString();
      saveRecipes();
      $scope.resetForm();
    };

    $scope.deleteRecipe = function(index) {
      if (!confirm('Delete this recipe?')) return;
      $scope.recipes.splice(index, 1);
      saveRecipes();
      if ($scope.viewing && $scope.viewingIndex === index) {
        $scope.closeView();
      }
    };

    $scope.viewRecipe = function(index) {
      $scope.viewing = angular.copy($scope.recipes[index]);
      $scope.viewingIndex = index;
      document.body.classList.add('show-viewer');
    };

    $scope.closeView = function() {
      $scope.viewing = null;
      $scope.viewingIndex = -1;
      document.body.classList.remove('show-viewer');
    };

    $scope.resetForm = function() {
      $scope.form = {};
      $scope.isEditing = false;
      $scope.editIndex = -1;
      const el = document.querySelector('input[type=file]');
      if (el) el.value = null;
    };

    $scope.handleImage = function(input) {
      const file = input.files && input.files[0];
      if (!file) return $scope.$applyAsync();
      const reader = new FileReader();
      reader.onload = function(e) {
        $scope.$apply(function() {
          $scope.form.image = e.target.result; // data URL
        });
      };
      reader.readAsDataURL(file);
    };

    $scope.searchFilter = function(item) {
      if (!$scope.searchText) return true;
      const q = $scope.searchText.toLowerCase();
      return (item.title && item.title.toLowerCase().indexOf(q) !== -1) ||
             (item.ingredients && item.ingredients.toLowerCase().indexOf(q) !== -1);
    };

    $scope.parseIngredients = function(ingredientsStr) {
      if (!ingredientsStr) return [];
      return ingredientsStr
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0);
    };

    // initialize
    loadRecipes();
  }]);
