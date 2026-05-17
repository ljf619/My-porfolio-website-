# Architecture Documentation

This document describes the Clean Architecture + MVVM pattern used in the Document Reader Pro application.

## Table of Contents
1. [Overview](#overview)
2. [Architecture Layers](#architecture-layers)
3. [Design Patterns](#design-patterns)
4. [Data Flow](#data-flow)
5. [Module Organization](#module-organization)
6. [Adding New Features](#adding-new-features)
7. [Testing Strategy](#testing-strategy)

---

## Overview

Document Reader Pro follows **Clean Architecture** principles combined with **MVVM** (Model-View-ViewModel) pattern to ensure:

✅ **Separation of Concerns** - Each layer has a specific responsibility  
✅ **Testability** - Easy unit testing with dependency injection  
✅ **Maintainability** - Clear structure for adding features  
✅ **Scalability** - Handles growing codebase with consistent patterns  
✅ **Flexibility** - Easy to swap implementations without affecting other layers  

### Key Principles

```
Independent Frameworks
        ↓
Enterprise Business Rules
        ↓
Application Business Rules
        ↓
Interface Adapters
        ↓
Frameworks & Drivers
```

---

## Architecture Layers

### 1. Presentation Layer (UI)

**Location**: `app/src/main/java/com/ljf619/documentreader/presentation/`

**Responsibility**: Display data to user and handle user interactions

**Components**:

#### Screens (UI)
```kotlin
// Example: DocumentListScreen.kt
@Composable
fun DocumentListScreen(
    viewModel: DocumentViewModel = koinViewModel(),
    onDocumentClick: (Document) -> Unit
) {
    val documents by viewModel.documents.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    
    LazyColumn {
        items(documents) { document ->
            DocumentItem(
                document = document,
                onClick = { onDocumentClick(document) }
            )
        }
    }
}
```

**Characteristics**:
- Pure Jetpack Compose UI
- No business logic
- Observes ViewModel state
- Doesn't directly access data layer
- Reactive to state changes

#### ViewModels
```kotlin
// Example: DocumentViewModel.kt
class DocumentViewModel(
    private val getDocumentsUseCase: GetDocumentsUseCase
) : ViewModel() {
    
    private val _documents = MutableStateFlow<List<Document>>(emptyList())
    val documents: StateFlow<List<Document>> = _documents.asStateFlow()
    
    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()
    
    fun loadDocuments() {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = getDocumentsUseCase()
                _documents.value = result
            } finally {
                _isLoading.value = false
            }
        }
    }
}
```

**Characteristics**:
- Manages UI state
- Survives configuration changes
- Uses Coroutines for async operations
- Exposes StateFlow for reactive UI
- No direct dependencies on UI components

#### Components (Reusable Compose Components)
```kotlin
// Example: DocumentCard.kt
@Composable
fun DocumentCard(
    document: Document,
    modifier: Modifier = Modifier,
    onClick: () -> Unit = {}
) {
    Card(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(8.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Text(
                text = document.name,
                style = MaterialTheme.typography.headlineSmall
            )
            Text(
                text = document.size,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
```

### 2. Domain Layer (Business Logic)

**Location**: `app/src/main/java/com/ljf619/documentreader/domain/`

**Responsibility**: Define business rules and use cases

**Components**:

#### Models
```kotlin
// Example: Document.kt (Domain Model)
data class Document(
    val id: String,
    val name: String,
    val path: String,
    val type: DocumentType,
    val size: Long,
    val createdAt: LocalDateTime,
    val lastModified: LocalDateTime
)

enum class DocumentType {
    PDF, WORD, EXCEL, POWERPOINT, TEXT
}
```

**Characteristics**:
- Pure Kotlin objects
- No Android dependencies
- Serializable for database/network
- Immutable data classes

#### Repository Interfaces
```kotlin
// Example: DocumentRepository.kt (Interface)
interface DocumentRepository {
    suspend fun getAllDocuments(): Result<List<Document>>
    suspend fun getDocumentById(id: String): Result<Document>
    suspend fun saveDocument(document: Document): Result<Unit>
    suspend fun deleteDocument(id: String): Result<Unit>
}
```

**Characteristics**:
- Define contracts for data access
- Return `Result<T>` for error handling
- Suspend functions for async operations
- No implementation details

#### Use Cases (Interactors)
```kotlin
// Example: GetDocumentsUseCase.kt
class GetDocumentsUseCase(
    private val documentRepository: DocumentRepository
) {
    suspend operator fun invoke(): List<Document> {
        return documentRepository.getAllDocuments()
            .getOrElse { emptyList() }
    }
}

class OpenDocumentUseCase(
    private val documentRepository: DocumentRepository
) {
    suspend operator fun invoke(documentId: String): Result<Document> {
        return documentRepository.getDocumentById(documentId)
    }
}
```

**Characteristics**:
- One responsibility per use case
- `operator fun invoke()` for clean calling syntax
- Orchestrates repository calls
- Implements business rules
- No UI or framework dependencies

### 3. Data Layer (Data Access)

**Location**: `app/src/main/java/com/ljf619/documentreader/data/`

**Responsibility**: Provide data from local/remote sources

**Components**:

#### Local Data Sources
```kotlin
// Example: DocumentLocalDataSource.kt
class DocumentLocalDataSource(
    private val documentDao: DocumentDao
) {
    suspend fun getAllDocuments(): List<DocumentEntity> {
        return documentDao.getAllDocuments()
    }
    
    suspend fun getDocumentById(id: String): DocumentEntity? {
        return documentDao.getDocumentById(id)
    }
    
    suspend fun insertDocument(document: DocumentEntity) {
        documentDao.insert(document)
    }
}
```

#### Database Entities
```kotlin
// Example: DocumentEntity.kt (Room Entity)
@Entity(tableName = "documents")
data class DocumentEntity(
    @PrimaryKey val id: String,
    val name: String,
    val path: String,
    val type: String,
    val size: Long,
    val createdAt: Long,
    val lastModified: Long
)

@Dao
interface DocumentDao {
    @Query("SELECT * FROM documents")
    suspend fun getAllDocuments(): List<DocumentEntity>
    
    @Query("SELECT * FROM documents WHERE id = :id")
    suspend fun getDocumentById(id: String): DocumentEntity?
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(document: DocumentEntity)
    
    @Delete
    suspend fun delete(document: DocumentEntity)
}
```

#### Repository Implementation
```kotlin
// Example: DocumentRepositoryImpl.kt
class DocumentRepositoryImpl(
    private val localDataSource: DocumentLocalDataSource
) : DocumentRepository {
    
    override suspend fun getAllDocuments(): Result<List<Document>> {
        return try {
            val entities = localDataSource.getAllDocuments()
            val documents = entities.map { it.toDomain() }
            Result.success(documents)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    override suspend fun getDocumentById(id: String): Result<Document> {
        return try {
            val entity = localDataSource.getDocumentById(id)
                ?: return Result.failure(Exception("Document not found"))
            Result.success(entity.toDomain())
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // Mapper function
    private fun DocumentEntity.toDomain() = Document(
        id = id,
        name = name,
        path = path,
        type = DocumentType.valueOf(type),
        size = size,
        createdAt = Instant.ofEpochMilli(createdAt).atZone(ZoneId.systemDefault()).toLocalDateTime(),
        lastModified = Instant.ofEpochMilli(lastModified).atZone(ZoneId.systemDefault()).toLocalDateTime()
    )
}
```

---

## Design Patterns

### 1. Repository Pattern

```
ViewModel
    ↓
UseCase
    ↓
Repository Interface
    ↓
Repository Implementation
    ↓
Data Sources (Local/Remote)
    ↓
Database/Network
```

**Benefits**:
- Abstracts data access logic
- Easy to mock for testing
- Single source of truth
- Easy to change data source

### 2. MVVM Pattern

```
View (Composable)
    ↓ (observes)
StateFlow
    ↓ (emits)
ViewModel (State Management)
    ↓ (calls)
UseCase
    ↓
Repository
```

### 3. Dependency Injection (Koin)

```kotlin
// Example: DIModule.kt
val appModule = module {
    // ViewModels
    viewModel { DocumentViewModel(get()) }
    
    // UseCases
    single { GetDocumentsUseCase(get()) }
    single { OpenDocumentUseCase(get()) }
    
    // Repositories
    single<DocumentRepository> { 
        DocumentRepositoryImpl(get()) 
    }
    
    // Data Sources
    single { DocumentLocalDataSource(get()) }
    
    // Database
    single { 
        Room.databaseBuilder(
            get(),
            AppDatabase::class.java,
            "document_reader_db"
        ).build()
    }
    
    single { get<AppDatabase>().documentDao() }
}
```

**Benefits**:
- Loose coupling between components
- Easy testing with mock objects
- Centralized configuration
- Clean component creation

---

## Data Flow

### Example: Loading Documents

```
User opens app
    ↓
DocumentListScreen loads
    ↓
ViewModel.loadDocuments() called
    ↓
GetDocumentsUseCase() invoked
    ↓
DocumentRepository.getAllDocuments() called
    ↓
DocumentLocalDataSource retrieves data
    ↓
DocumentDao queries database
    ↓
Result flows back up
    ↓
DocumentEntity → Document (mapping)
    ↓
ViewModel emits to documents StateFlow
    ↓
Screen observes and recomposes
    ↓
UI updates with documents
```

### Complete Code Example

**ViewModel**:
```kotlin
class DocumentListViewModel(
    private val getDocumentsUseCase: GetDocumentsUseCase
) : ViewModel() {
    
    private val _uiState = MutableStateFlow<UiState>(UiState.Loading)
    val uiState: StateFlow<UiState> = _uiState.asStateFlow()
    
    init {
        loadDocuments()
    }
    
    private fun loadDocuments() {
        viewModelScope.launch {
            _uiState.value = UiState.Loading
            try {
                val documents = getDocumentsUseCase()
                _uiState.value = UiState.Success(documents)
            } catch (e: Exception) {
                _uiState.value = UiState.Error(e.message ?: "Unknown error")
            }
        }
    }
}

sealed class UiState {
    object Loading : UiState()
    data class Success(val documents: List<Document>) : UiState()
    data class Error(val message: String) : UiState()
}
```

**Screen**:
```kotlin
@Composable
fun DocumentListScreen(
    viewModel: DocumentListViewModel = koinViewModel()
) {
    val uiState by viewModel.uiState.collectAsState()
    
    when (uiState) {
        is UiState.Loading -> {
            CircularProgressIndicator()
        }
        is UiState.Success -> {
            LazyColumn {
                items((uiState as UiState.Success).documents) { document ->
                    DocumentCard(document)
                }
            }
        }
        is UiState.Error -> {
            Text((uiState as UiState.Error).message)
        }
    }
}
```

---

## Module Organization

```
app/src/main/java/com/ljf619/documentreader/
│
├── MainActivity.kt                # App entry point
├── MainApplication.kt             # Application class
│
├── presentation/                  # UI Layer
│   ├── components/               # Reusable Compose components
│   │   ├── DocumentCard.kt
│   │   ├── DocumentList.kt
│   │   └── ...
│   │
│   ├── screens/                  # Full screens
│   │   ├── DocumentListScreen.kt
│   │   ├── ReaderScreen.kt
│   │   ├── SettingsScreen.kt
│   │   └── ...
│   │
│   ├── viewmodel/                # ViewModels
│   │   ├── DocumentListViewModel.kt
│   │   ├── ReaderViewModel.kt
│   │   └── ...
│   │
│   ├── navigation/               # Navigation
│   │   ├── NavigationGraph.kt
│   │   └── Route.kt
│   │
│   └── theme/                    # Material 3 theming
│       ├── Color.kt
│       ├── Type.kt
│       └── Theme.kt
│
├── domain/                        # Business Logic Layer
│   ├── model/                    # Domain models
│   │   ├── Document.kt
│   │   └── ...
│   │
│   ├── repository/               # Repository interfaces
│   │   ├── DocumentRepository.kt
│   │   └── ...
│   │
│   └── usecase/                  # Use cases
│       ├── GetDocumentsUseCase.kt
│       ├── OpenDocumentUseCase.kt
│       └── ...
│
├── data/                          # Data Access Layer
│   ├── local/
│   │   ├── database/             # Room database
│   │   │   ├── AppDatabase.kt
│   │   │   ├── DocumentEntity.kt
│   │   │   └── DocumentDao.kt
│   │   │
│   │   ├── preferences/          # DataStore
│   │   │   └── PreferencesManager.kt
│   │   │
│   │   └── DocumentLocalDataSource.kt
│   │
│   └── repository/               # Repository implementations
│       └── DocumentRepositoryImpl.kt
│
├── di/                            # Dependency Injection
│   └── AppModule.kt
│
└── util/                          # Utilities
    ├── Logger.kt
    ├── Extensions.kt
    └── Constants.kt
```

---

## Adding New Features

### Step 1: Create Domain Model

```kotlin
// domain/model/NewFeature.kt
data class NewFeature(
    val id: String,
    val name: String,
    val description: String
)
```

### Step 2: Create Repository Interface

```kotlin
// domain/repository/NewFeatureRepository.kt
interface NewFeatureRepository {
    suspend fun getNewFeatures(): Result<List<NewFeature>>
    suspend fun saveNewFeature(feature: NewFeature): Result<Unit>
}
```

### Step 3: Create Use Case

```kotlin
// domain/usecase/GetNewFeaturesUseCase.kt
class GetNewFeaturesUseCase(
    private val repository: NewFeatureRepository
) {
    suspend operator fun invoke(): List<NewFeature> {
        return repository.getNewFeatures()
            .getOrElse { emptyList() }
    }
}
```

### Step 4: Create Data Layer

```kotlin
// data/local/NewFeatureEntity.kt
@Entity(tableName = "new_features")
data class NewFeatureEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String
)

@Dao
interface NewFeatureDao {
    @Query("SELECT * FROM new_features")
    suspend fun getAll(): List<NewFeatureEntity>
}

// data/local/NewFeatureLocalDataSource.kt
class NewFeatureLocalDataSource(
    private val dao: NewFeatureDao
) {
    suspend fun getAll(): List<NewFeatureEntity> = dao.getAll()
}

// data/repository/NewFeatureRepositoryImpl.kt
class NewFeatureRepositoryImpl(
    private val localDataSource: NewFeatureLocalDataSource
) : NewFeatureRepository {
    override suspend fun getNewFeatures(): Result<List<NewFeature>> {
        return try {
            val entities = localDataSource.getAll()
            Result.success(entities.map { it.toDomain() })
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    override suspend fun saveNewFeature(feature: NewFeature): Result<Unit> {
        // Implementation
        return Result.success(Unit)
    }
}
```

### Step 5: Create ViewModel

```kotlin
// presentation/viewmodel/NewFeatureViewModel.kt
class NewFeatureViewModel(
    private val getNewFeaturesUseCase: GetNewFeaturesUseCase
) : ViewModel() {
    
    private val _features = MutableStateFlow<List<NewFeature>>(emptyList())
    val features: StateFlow<List<NewFeature>> = _features.asStateFlow()
    
    fun loadFeatures() {
        viewModelScope.launch {
            val result = getNewFeaturesUseCase()
            _features.value = result
        }
    }
}
```

### Step 6: Create UI

```kotlin
// presentation/screens/NewFeatureScreen.kt
@Composable
fun NewFeatureScreen(
    viewModel: NewFeatureViewModel = koinViewModel()
) {
    val features by viewModel.features.collectAsState()
    
    LazyColumn {
        items(features) { feature ->
            NewFeatureCard(feature)
        }
    }
}

// presentation/components/NewFeatureCard.kt
@Composable
fun NewFeatureCard(feature: NewFeature) {
    Card {
        Column {
            Text(feature.name)
            Text(feature.description)
        }
    }
}
```

### Step 7: Register in DI

```kotlin
// di/AppModule.kt
val appModule = module {
    // ... existing modules ...
    
    // New Feature
    viewModel { NewFeatureViewModel(get()) }
    single { GetNewFeaturesUseCase(get()) }
    single<NewFeatureRepository> { NewFeatureRepositoryImpl(get()) }
    single { NewFeatureLocalDataSource(get()) }
    
    // Add dao to database builder
    // (Modify AppDatabase)
}
```

---

## Testing Strategy

### Unit Testing ViewModels

```kotlin
class NewFeatureViewModelTest {
    
    private lateinit var viewModel: NewFeatureViewModel
    private val getNewFeaturesUseCase: GetNewFeaturesUseCase = mockk()
    
    @Before
    fun setUp() {
        viewModel = NewFeatureViewModel(getNewFeaturesUseCase)
    }
    
    @Test
    fun testLoadFeatures() = runTest {
        // Arrange
        val mockFeatures = listOf(
            NewFeature("1", "Feature 1", "Description 1"),
            NewFeature("2", "Feature 2", "Description 2")
        )
        coEvery { getNewFeaturesUseCase() } returns mockFeatures
        
        // Act
        viewModel.loadFeatures()
        
        // Assert
        advanceUntilIdle()
        assertEquals(mockFeatures, viewModel.features.value)
    }
}
```

### Unit Testing Use Cases

```kotlin
class GetNewFeaturesUseCaseTest {
    
    private lateinit var useCase: GetNewFeaturesUseCase
    private val repository: NewFeatureRepository = mockk()
    
    @Before
    fun setUp() {
        useCase = GetNewFeaturesUseCase(repository)
    }
    
    @Test
    suspend fun testGetNewFeatures() {
        // Arrange
        val mockFeatures = listOf(NewFeature("1", "Test", "Test"))
        coEvery { repository.getNewFeatures() } returns Result.success(mockFeatures)
        
        // Act
        val result = useCase()
        
        // Assert
        assertEquals(mockFeatures, result)
    }
}
```

### Unit Testing Repositories

```kotlin
class NewFeatureRepositoryImplTest {
    
    private lateinit var repository: NewFeatureRepositoryImpl
    private val localDataSource: NewFeatureLocalDataSource = mockk()
    
    @Before
    fun setUp() {
        repository = NewFeatureRepositoryImpl(localDataSource)
    }
    
    @Test
    suspend fun testGetNewFeatures_Success() {
        // Arrange
        val mockEntities = listOf(
            NewFeatureEntity("1", "Feature 1", "Description 1")
        )
        coEvery { localDataSource.getAll() } returns mockEntities
        
        // Act
        val result = repository.getNewFeatures()
        
        // Assert
        assertTrue(result.isSuccess)
        assertEquals(1, result.getOrNull()?.size)
    }
}
```

---

## Best Practices

1. **Single Responsibility** - Each class has one reason to change
2. **Dependency Injection** - Never `new` objects, inject dependencies
3. **Immutability** - Use `val`, data classes, and immutable collections
4. **Error Handling** - Use `Result<T>` or exceptions appropriately
5. **Testing** - Write tests for ViewModels, UseCases, and Repositories
6. **Comments** - Document complex business logic
7. **Naming** - Use clear, descriptive names
8. **KISS** - Keep it simple, don't over-engineer

---

**For questions or clarifications about architecture, refer to Uncle Bob's Clean Architecture principles or reach out to the team.**
